import type { Metadata } from "next";

import { MemoryNotes } from "@/components/demo/memory-notes";

export const metadata: Metadata = { title: "Our story" };

export default function PreviewStoryPage() {
  return (
    <div className="demo-page">
      <header className="demo-page-heading"><div><p className="eyebrow">The days that make a life</p><h1>Our story.</h1><p>A place for memories you choose to keep, in your own words.</p></div></header>
      <MemoryNotes />
    </div>
  );
}
