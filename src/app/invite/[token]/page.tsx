import { LockKeyhole } from "lucide-react";
import type { Metadata } from "next";

import { Brand } from "@/components/brand";
import { InvitationGate } from "@/components/invitation/invitation-gate";
import { isSupabaseConfigured } from "@/lib/env";
import { hashInvitationToken, isInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "A private invitation",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true }
};

export default async function InvitationLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let pinRequired = false;

  if (isSupabaseConfigured() && isInvitationToken(token)) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.rpc("inspect_story_invitation", {
        p_token_hash: hashInvitationToken(token)
      });
      const result = Array.isArray(data) ? data[0] : data;
      if (result?.available === true) {
        pinRequired = result.pin_required === true;
        return (
          <main className="invitation-page">
            <header className="invitation-topbar">
              <Brand compact />
              <span className="invitation-mode"><LockKeyhole aria-hidden="true" size={12} /> Private invitation</span>
            </header>
            <section className="invitation-main" aria-label="Private invitation access">
              <InvitationGate pinRequired={pinRequired} token={token} />
            </section>
          </main>
        );
      }
    }
  }

  return (
    <main className="quiet-page">
      <section className="quiet-card" aria-labelledby="unavailable-title">
        <Brand compact />
        <p className="eyebrow" style={{ marginTop: "2rem" }}>Private access</p>
        <h1 id="unavailable-title">This invitation isn’t available.</h1>
        <p>It may have expired or been closed. No story details are shown here.</p>
      </section>
    </main>
  );
}
