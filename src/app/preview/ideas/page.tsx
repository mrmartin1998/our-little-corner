import type { Metadata } from "next";

import { ActivityBrowser } from "@/components/demo/activity-browser";

export const metadata: Metadata = { title: "Date ideas" };

export default function PreviewIdeasPage() {
  return (
    <div className="demo-page">
      <header className="demo-page-heading">
        <div><p className="eyebrow">A little variety for two</p><h1>Date ideas.</h1><p>Stay in, head out, or let the wheel make the tiny decision.</p></div>
      </header>
      <ActivityBrowser />
    </div>
  );
}
