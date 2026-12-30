import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, LockKeyhole } from "lucide-react";

import { AppFrame } from "@/components/app/app-frame";
import { Brand } from "@/components/brand";
import { BootstrapSpaceForm } from "@/components/owner/bootstrap-space-form";
import { InvitationEditor } from "@/components/invitation/invitation-editor";
import { invitationTemplate, parseInvitationStory } from "@/lib/invitations/story";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Invitation workshop",
  robots: { index: false, follow: false, noarchive: true }
};

export default async function OwnerInvitationPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="quiet-page">
        <section className="quiet-card">
          <Brand compact />
          <p className="eyebrow" style={{ marginTop: "2rem" }}>Owner setup</p>
          <h1>The invitation workshop is waiting for its private connection.</h1>
          <p>Copy the example environment file, add your Supabase URL and publishable key, then restart the local app.</p>
          <Link className="button button-secondary" href="/">
            <ArrowLeft aria-hidden="true" size={15} /> Back to the private entry
          </Link>
        </section>
      </main>
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/login");
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/login");

  const { data: membership } = await supabase
    .from("space_members")
    .select("space_id, role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (!membership) {
    return (
      <main className="quiet-page">
        <section className="quiet-card">
          <div className="gate-icon" aria-hidden="true"><LockKeyhole size={18} /></div>
          <p className="eyebrow" style={{ marginTop: "1rem" }}>One space, shared by two</p>
          <h1>Set up your corner.</h1>
          <p>This creates the one private shared space for this app. The second account joins later with its own invitation.</p>
          <BootstrapSpaceForm />
        </section>
      </main>
    );
  }

  const { data: space } = await supabase.from("spaces").select("name").eq("id", membership.space_id).maybeSingle();
  const spaceName = typeof space?.name === "string" ? space.name : "Our Little Corner";

  if (membership.role !== "owner") {
    return (
      <AppFrame isOwner={false} spaceName={spaceName}>
        <main className="dashboard-content">
          <section className="owner-setup-card">
            <p className="eyebrow">Private invitation</p>
            <h1>Owner access only.</h1>
            <p>The story editor belongs to the person who created this shared space.</p>
          </section>
        </main>
      </AppFrame>
    );
  }

  const { data: draft } = await supabase
    .from("invitations")
    .select("id, title, intro, final_question, yes_message, talk_message, not_now_message")
    .eq("space_id", membership.space_id)
    .eq("purpose", "story")
    .eq("status", "draft")
    .maybeSingle();

  let initialStory = invitationTemplate;
  if (draft) {
    const { data: chapters } = await supabase
      .from("invitation_chapters")
      .select("id, sort_order, chapter_type, title, body, note")
      .eq("invitation_id", draft.id)
      .order("sort_order");
    const parsedStory = parseInvitationStory({
      title: draft.title,
      intro: draft.intro,
      finalQuestion: draft.final_question,
      yesMessage: draft.yes_message,
      talkMessage: draft.talk_message,
      notNowMessage: draft.not_now_message,
      chapters: (chapters || []).map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        body: chapter.body,
        note: chapter.note || undefined,
        type: chapter.chapter_type
      }))
    });
    if (parsedStory) initialStory = parsedStory;
  }

  const { data: published } = await supabase
    .from("invitations")
    .select("status, expires_at, pin_protected")
    .eq("space_id", membership.space_id)
    .eq("purpose", "story")
    .eq("status", "published")
    .maybeSingle();
  const { data: revoked } = published ? { data: null } : await supabase
    .from("invitations")
    .select("status")
    .eq("space_id", membership.space_id)
    .eq("purpose", "story")
    .eq("status", "revoked")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: joinPublished } = await supabase
    .from("invitations")
    .select("status, expires_at")
    .eq("space_id", membership.space_id)
    .eq("purpose", "join")
    .eq("status", "published")
    .maybeSingle();
  const { data: joinRevoked } = joinPublished ? { data: null } : await supabase
    .from("invitations")
    .select("status")
    .eq("space_id", membership.space_id)
    .eq("purpose", "join")
    .eq("status", "revoked")
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();

  const invitationStatus = published ? "published" : revoked ? "revoked" : "draft";
  const joinStatus = joinPublished ? "published" : joinRevoked ? "revoked" : "draft";

  return (
    <AppFrame isOwner spaceName={spaceName}>
      <InvitationEditor
        expiresAt={published?.expires_at || null}
        initialStory={initialStory}
        invitationStatus={invitationStatus}
        joinExpiresAt={joinPublished?.expires_at || null}
        joinStatus={joinStatus}
        pinProtected={published?.pin_protected === true}
      />
    </AppFrame>
  );
}
