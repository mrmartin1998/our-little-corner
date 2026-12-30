import type { Metadata } from "next";

import { AdventureBoard } from "@/components/demo/adventure-board";

export const metadata: Metadata = { title: "Adventures" };

export default function PreviewAdventuresPage() {
  return (
    <div className="demo-page">
      <header className="demo-page-heading"><div><p className="eyebrow">From tiny weekends to someday trips</p><h1>Little adventures.</h1><p>A shared list for things you might enjoy experiencing together.</p></div></header>
      <AdventureBoard />
    </div>
  );
}
