import type { Metadata } from "next";
import { cookies } from "next/headers";

import { InvitationExperience } from "@/components/invitation/invitation-experience";
import { parseInvitationStory } from "@/lib/invitations/story";
import { hashInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "A private invitation",
  robots: { index: false, follow: false, noarchive: true, nosnippet: true }
};

export default async function PrivateInvitationStoryPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("story_session")?.value;
  const supabase = await createSupabaseServerClient();
  const sessionHash = sessionToken ? hashInvitationToken(sessionToken) : null;
  const { data } = supabase && sessionHash
    ? await supabase.rpc("read_story_invitation", { p_session_hash: sessionHash })
    : { data: null };
  const story = parseInvitationStory(data);

  if (!story) {
    return (
      <main className="quiet-page">
        <section className="quiet-card">
          <p className="eyebrow">Private access</p>
          <h1>This invitation isn’t available.</h1>
          <p>It may have expired or been closed. No story details are shown here.</p>
        </section>
      </main>
    );
  }

  return <InvitationExperience mode="live" story={story} />;
}
