import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, LockKeyhole, Sparkle } from "lucide-react";

import { Brand } from "@/components/brand";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PrivateEntryPage() {
  const supabase = await createSupabaseServerClient();
  if (supabase) {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      const { data: membership } = await supabase
        .from("space_members")
        .select("space_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (membership) {
        redirect("/app");
      }
      redirect("/owner/invitation");
    }
  }

  return (
    <main className="entry-page">
      <header className="entry-header">
        <Brand />
        <span className="private-pill">
          <LockKeyhole aria-hidden="true" size={13} strokeWidth={1.8} />
          PRIVATE SPACE
        </span>
      </header>

      <section aria-labelledby="entry-title" className="entry-card">
        <div aria-hidden="true" className="entry-still-life">
          <div className="paper-shadow" />
          <div className="paper-note">
            <div className="paper-line paper-line-short" />
            <div className="paper-line" />
            <div className="paper-line paper-line-mid" />
            <div className="paper-seal">o</div>
          </div>
          <Sparkle className="entry-sparkle sparkle-one" size={22} strokeWidth={1.35} />
          <Sparkle className="entry-sparkle sparkle-two" size={14} strokeWidth={1.35} />
          <span className="entry-stem stem-one" />
          <span className="entry-stem stem-two" />
        </div>

        <div className="entry-copy">
          <p className="eyebrow">A small place for the good stuff</p>
          <h1 id="entry-title">This little corner is private.</h1>
          <p className="entry-description">
            It opens for its invited people only. If you have an account, you can come in here.
          </p>
          <Link className="button button-primary entry-button" href="/login">
            Sign in <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
          {process.env.NODE_ENV === "development" ? (
            <Link className="preview-entry-link" href="/preview">Explore the clickable mockup <ArrowUpRight aria-hidden="true" size={14} /></Link>
          ) : null}
          {!isSupabaseConfigured() ? (
            <p className="setup-note">
              <span className="setup-dot" />
              The private connection is waiting for its setup.
            </p>
          ) : (
            <p className="entry-footnote">If you were given an invitation link, open that link directly.</p>
          )}
        </div>
      </section>

      <footer className="entry-footer">
        <span>Made for two, kept to two.</span>
        <span aria-hidden="true" className="footer-doodle">✳</span>
      </footer>
    </main>
  );
}
