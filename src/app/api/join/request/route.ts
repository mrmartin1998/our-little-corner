import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { hashInvitationToken, isInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const JoinRequestSchema = z.object({
  token: z.string().max(128),
  email: z.string().trim().email().max(254)
});

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ ok: false, message: "This invitation could not be used." }, { status: 403 });
  }

  let input: z.infer<typeof JoinRequestSchema>;
  try {
    input = JoinRequestSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ ok: false, message: "Enter a valid email address and try again." }, { status: 400 });
  }
  if (!isInvitationToken(input.token)) {
    return NextResponse.json({ ok: false, message: "This invitation could not be used." }, { status: 404 });
  }

  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();
  if (!supabase || !admin) {
    return NextResponse.json({ ok: false, message: "Private onboarding is not connected yet." }, { status: 503 });
  }

  const { data: attemptCreated, error: attemptError } = await supabase.rpc("create_join_attempt", {
    p_token_hash: hashInvitationToken(input.token),
    p_email: input.email.toLowerCase()
  });
  if (attemptError || attemptCreated !== true) {
    return NextResponse.json({ ok: false, message: "This invitation could not be used. Check the address and try again." }, { status: 400 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin;
  const callback = new URL("/auth/callback", appUrl).toString();
  const email = input.email.toLowerCase();
  const pageSize = 100;
  let existingUser: boolean | null = null;
  for (let page = 1; page <= 1000; page += 1) {
    const { data: users, error: usersError } = await admin.auth.admin.listUsers({ page, perPage: pageSize });
    if (usersError) break;
    if (users.users.some((user) => user.email?.toLowerCase() === email)) {
      existingUser = true;
      break;
    }
    if (users.users.length < pageSize) {
      existingUser = false;
      break;
    }
  }
  if (existingUser === null) {
    return NextResponse.json({ ok: false, message: "The sign-in link could not be sent. Please try again." }, { status: 503 });
  }

  const authError = existingUser
    ? (await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: callback }
      })).error
    : (await admin.auth.admin.inviteUserByEmail(email, { redirectTo: callback })).error;

  if (authError) {
    return NextResponse.json({ ok: false, message: "The sign-in link could not be sent. Please try again." }, { status: 503 });
  }

  const response = NextResponse.json({
    ok: true,
    message: "If this address is eligible, a sign-in link is on its way. Open it within 20 minutes to finish joining."
  });
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
