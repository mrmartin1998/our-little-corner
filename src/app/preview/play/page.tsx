import type { Metadata } from "next";

import { GameRoom } from "@/components/demo/game-room";

export const metadata: Metadata = { title: "Play together" };

export default function PreviewPlayPage() {
  return (
    <div className="demo-page">
      <header className="demo-page-heading"><div><p className="eyebrow">Small games, good conversations</p><h1>Play together.</h1><p>Choose a deck, pass the phone, and see where a question goes.</p></div></header>
      <GameRoom />
    </div>
  );
}
