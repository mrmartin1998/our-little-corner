import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default function JoinProblemPage() {
  return (
    <main className="quiet-page">
      <section className="quiet-card">
        <p className="eyebrow">Private access</p>
        <h1>This join link can’t be completed.</h1>
        <p>It may have expired, been used, or been closed. Ask the owner for a fresh invitation if you still want to join.</p>
        <Link className="button button-secondary" href="/">
          <ArrowLeft aria-hidden="true" size={15} /> Leave this page
        </Link>
      </section>
    </main>
  );
}
