import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { hashInvitationToken, isInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const RequestSchema = z.object({
  token: z.string().max(128),
  pin: z.string().max(32).optional()
});

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) {
    return NextResponse.json({ ok: false, message: "This invitation could not be opened." }, { status: 403 });
  }

  let input: z.infer<typeof RequestSchema>;
  try {
    input = RequestSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ ok: false, message: "This invitation could not be opened." }, { status: 400 });
  }

  if (!isInvitationToken(input.token)) {
    return NextResponse.json({ ok: false, message: "This invitation could not be opened." }, { status: 404 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, message: "This invitation could not be opened." }, { status: 404 });
  }

  const { data, error } = await supabase.rpc("create_story_session", {
    p_token_hash: hashInvitationToken(input.token),
    p_pin: input.pin || null
  });
  if (error) {
    return NextResponse.json({ ok: false, message: "This invitation could not be opened. Please try again." }, { status: 400 });
  }

  const result = Array.isArray(data) ? data[0] : data;
  if (result?.result === "pin_required") {
    return NextResponse.json({ ok: false, message: "Enter the PIN to open this invitation." }, { status: 401 });
  }
  if (result?.result === "locked") {
    return NextResponse.json({ ok: false, message: "Too many attempts. Please try again later." }, { status: 429 });
  }
  if (result?.result !== "authorized" || typeof result.session_token !== "string") {
    return NextResponse.json({ ok: false, message: "That didn’t match. Please check the link or PIN." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "private, no-store" } });
  response.cookies.set("story_session", result.session_token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 15 * 60,
    path: "/invite"
  });
  return response;
}
