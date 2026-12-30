import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";

import { Brand } from "@/components/brand";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false, noarchive: true }
};

export default function LoginPage() {
  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Brand />
      </header>
      <section className="auth-layout">
        <div className="auth-story">
          <p className="eyebrow">A quiet little place</p>
          <h1>Come in when you’re ready.</h1>
          <p>
            This is a private space for its invited people. Sign in with the email connected to your account.
          </p>
          <p className="auth-whisper">No counters. No noise. Just the good stuff.</p>
        </div>
        <div className="auth-panel">
          <div className="gate-icon" aria-hidden="true"><LockKeyhole size={18} /></div>
          <h2 style={{ marginTop: "1rem" }}>A little note in your inbox</h2>
          <p>We’ll send a one-time sign-in link. It opens the same account on your phone or computer.</p>
          {isSupabaseConfigured() ? (
            <LoginForm />
          ) : (
            <>
              <p className="form-message">Private sign-in is waiting for its Supabase connection.</p>
              <p className="form-help">The setup steps are in the project README. No account or email is created from this page yet.</p>
            </>
          )}
          <Link className="inline-link" href="/" style={{ display: "inline-flex", alignItems: "center", gap: ".35rem", marginTop: "1.2rem", fontSize: ".78rem" }}>
            <ArrowLeft aria-hidden="true" size={14} /> Back to the private entry
          </Link>
        </div>
      </section>
    </main>
  );
}
