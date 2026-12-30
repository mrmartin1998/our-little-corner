import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";

import { Brand } from "@/components/brand";
import { JoinForm } from "@/components/auth/join-form";
import { isSupabaseConfigured } from "@/lib/env";
import { hashInvitationToken, isInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Join a private space",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true }
};

export default async function JoinInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let invitationAvailable = false;

  if (isSupabaseConfigured() && isInvitationToken(token)) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.rpc("inspect_join_invitation", {
        p_token_hash: hashInvitationToken(token)
      });
      invitationAvailable = data === true;
    }
  }

  if (!invitationAvailable) {
    return (
      <main className="quiet-page">
        <section className="quiet-card">
          <Brand compact />
          <p className="eyebrow" style={{ marginTop: "2rem" }}>Private access</p>
          <h1>This invitation isn’t available.</h1>
          <p>It may have expired, been used, or been closed. No shared-space details are shown here.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <header className="auth-topbar"><Brand /></header>
      <section className="auth-layout">
        <div className="auth-story">
          <p className="eyebrow">A separate invitation</p>
          <h1>Make a little room.</h1>
          <p>This invitation is for joining the shared app. It is separate from the story and its question.</p>
          <p className="auth-whisper">Take your time. Joining is optional.</p>
        </div>
        <div className="auth-panel">
          <div className="gate-icon" aria-hidden="true"><LockKeyhole size={18} /></div>
          <h2 style={{ marginTop: "1rem" }}>Join the private space</h2>
          <p>Use an email address you can open now. The membership link expires after a short time.</p>
          <JoinForm token={token} />
        </div>
      </section>
    </main>
  );
}
