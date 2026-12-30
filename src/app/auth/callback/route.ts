import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const tokenType = request.nextUrl.searchParams.get("type");
  const supabase = await createSupabaseServerClient();

  if ((!code && !tokenHash) || !supabase) {
    return NextResponse.redirect(new URL("/login?state=unavailable", request.url), { status: 303 });
  }

  let error: Error | null = null;
  if (tokenHash) {
    const supportedTypes = new Set<EmailOtpType>(["signup", "invite", "magiclink", "recovery", "email_change", "email"]);
    if (!tokenType || !supportedTypes.has(tokenType as EmailOtpType)) {
      return NextResponse.redirect(new URL("/login?state=expired", request.url), { status: 303 });
    }
    const result = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tokenType as EmailOtpType });
    error = result.error;
  } else {
    const result = await supabase.auth.exchangeCodeForSession(code!);
    error = result.error;
  }
  if (error) {
    return NextResponse.redirect(new URL("/login?state=expired", request.url), { status: 303 });
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return NextResponse.redirect(new URL("/login?state=expired", request.url), { status: 303 });
  }

  // The pending join attempt is matched to the verified account email in Postgres.
  // This keeps the original join token and all application state out of the auth URL.
  await supabase.rpc("redeem_join_attempt");

  const { data: membership } = await supabase
    .from("space_members")
    .select("space_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  const response = NextResponse.redirect(
    new URL(membership ? "/app" : "/owner/invitation", request.url),
    { status: 303 }
  );
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
