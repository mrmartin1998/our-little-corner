"use server";

import { z } from "zod";

import { createSupabaseServerClient } from "@/lib/supabase/server";

const EmailSchema = z.string().trim().email().max(254);

export type LoginActionState = {
  status: "idle" | "sent" | "error";
  message: string;
};

export async function requestMagicLink(
  _previousState: LoginActionState,
  formData: FormData
): Promise<LoginActionState> {
  const parsedEmail = EmailSchema.safeParse(formData.get("email"));
  if (!parsedEmail.success) {
    return { status: "error", message: "Enter a valid email address to continue." };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { status: "error", message: "Private sign-in is not connected yet." };
  }

  const email = parsedEmail.data.toLowerCase();
  const redirectTo = process.env.NEXT_PUBLIC_APP_URL
    ? new URL("/auth/callback", process.env.NEXT_PUBLIC_APP_URL).toString()
    : "http://localhost:3000/auth/callback";

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: redirectTo
    }
  });

  if (error) {
    // Keep responses generic so the sign-in form does not reveal registered addresses.
    return { status: "error", message: "We couldn’t send a sign-in link just now. Check the address and try again." };
  }

  return {
    status: "sent",
    message: "If that address has an account, a sign-in link is on its way. You can close this page while it arrives."
  };
}
