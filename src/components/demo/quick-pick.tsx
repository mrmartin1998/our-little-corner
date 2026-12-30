"use client";

import { ArrowRight, Shuffle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { demoActivities, type DemoActivity } from "@/lib/demo/data";

export function QuickPick() {
  const [picked, setPicked] = useState<DemoActivity | null>(null);

  function chooseAnother() {
    const options = demoActivities.filter((activity) => activity.id !== picked?.id);
    setPicked(options[Math.floor(Math.random() * options.length)] ?? demoActivities[0]);
  }

  return (
    <section aria-labelledby="bored-title" className="bored-card">
      <div className="bored-doodle" aria-hidden="true"><span>?</span><i /><i /><i /></div>
      <div className="bored-copy">
        <p className="eyebrow">A tiny cure for “what now?”</p>
        <h2 id="bored-title">A little bored?</h2>
        {picked ? (
          <div aria-live="polite" className="quick-pick-result">
            <h3>{picked.title}</h3>
            <p>{picked.description}</p>
          </div>
        ) : <p>Let the corner choose something small and fun for you.</p>}
        <div className="bored-actions">
          <button className="button button-primary" onClick={chooseAnother} type="button">
            <Shuffle aria-hidden="true" size={15} /> {picked ? "Another idea" : "Pick for us"}
          </button>
          <Link className="inline-link" href="/preview/ideas">See all ideas <ArrowRight aria-hidden="true" size={14} /></Link>
        </div>
      </div>
    </section>
  );
}
