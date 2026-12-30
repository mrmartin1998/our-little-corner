import Link from "next/link";
import { BookHeart, House, Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { Brand } from "@/components/brand";

export function AppFrame({
  children,
  isOwner,
  spaceName
}: {
  children: ReactNode;
  isOwner: boolean;
  spaceName: string;
}) {
  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <Brand compact href="/app" />
        <div className="dashboard-header-right">
          <span>{spaceName}</span>
          <span aria-hidden="true" className="dashboard-avatar">✳</span>
        </div>
      </header>
      <nav aria-label="Main navigation" className="mobile-bottom-nav">
        <Link aria-current="page" href="/app">
          <House aria-hidden="true" size={17} strokeWidth={1.8} /> Home
        </Link>
        {isOwner ? (
          <Link href="/owner/invitation">
            <BookHeart aria-hidden="true" size={17} strokeWidth={1.8} /> Invitation
          </Link>
        ) : null}
        {process.env.NODE_ENV === "development" ? (
          <Link href="/preview">
            <Sparkles aria-hidden="true" size={17} strokeWidth={1.8} /> Preview
          </Link>
        ) : null}
      </nav>
      {children}
    </div>
  );
}
