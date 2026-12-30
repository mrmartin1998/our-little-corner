import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, BookHeart, LockKeyhole, Sparkles } from "lucide-react";

import { AppFrame } from "@/components/app/app-frame";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function AppHomePage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="quiet-page">
        <section className="quiet-card">
          <p className="eyebrow">Setup in progress</p>
          <h1>Your corner is waiting for its private connection.</h1>
          <p>Add the Supabase values from the project README to continue.</p>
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

  if (!membership) redirect("/owner/invitation");

  const { data: space } = await supabase
    .from("spaces")
    .select("name")
    .eq("id", membership.space_id)
    .maybeSingle();
  const spaceName = typeof space?.name === "string" ? space.name : "Our Little Corner";
  const isOwner = membership.role === "owner";

  return (
    <AppFrame isOwner={isOwner} spaceName={spaceName}>
      <main className="dashboard-content">
        <section className="dashboard-greeting" aria-labelledby="home-title">
          <div>
            <p className="eyebrow">A place for the two of you</p>
            <h1 id="home-title">Welcome in.</h1>
            <p>Take a breath. This space is yours to shape together.</p>
          </div>
          {isOwner ? (
            <Link className="button button-primary" href="/owner/invitation">
              {"Set up the invitation"} <ArrowRight aria-hidden="true" size={16} />
            </Link>
          ) : null}
        </section>

        <div className="dashboard-note">
          <LockKeyhole aria-hidden="true" size={18} />
          <p><strong>Private by design.</strong> Only members of this shared space can see what’s added here.</p>
        </div>

        <section aria-labelledby="next-title" className="dashboard-hero">
          <div className="dashboard-hero-copy">
            <p className="eyebrow">The first page</p>
            <h2 id="next-title">A story, in your own words.</h2>
            <p>
              The invitation editor is ready for your real copy. Add the details you want to share when it feels right.
            </p>
            {isOwner ? (
              <Link className="button button-primary" href="/owner/invitation">
                <BookHeart aria-hidden="true" size={16} /> Open the editor
              </Link>
            ) : null}
          </div>
        </section>

        <div className="dashboard-section-title">
          <h2>A small note</h2>
          <span>More corners will appear as they’re ready</span>
        </div>
        <div className="dashboard-note">
          <Sparkles aria-hidden="true" size={18} />
          <p>
            The shared home is in place. Dates, games, memories, recipes, and the bucket list are the next build slice.
          </p>
        </div>
      </main>
    </AppFrame>
  );
}
