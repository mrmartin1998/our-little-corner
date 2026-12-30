"use client";

import {
  BookHeart,
  ChefHat,
  Compass,
  Dice5,
  Ellipsis,
  House,
  MapPinned,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

import { Brand } from "@/components/brand";

const pages = [
  { href: "/preview", label: "Our home", icon: House },
  { href: "/preview/ideas", label: "Date ideas", icon: Compass },
  { href: "/preview/play", label: "Play together", icon: Dice5 },
  { href: "/preview/story", label: "Our story", icon: BookHeart },
  { href: "/preview/kitchen", label: "Our kitchen", icon: ChefHat },
  { href: "/preview/adventures", label: "Adventures", icon: MapPinned }
];

export function DemoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const isMorePage = pathname.startsWith("/preview/kitchen") || pathname.startsWith("/preview/adventures");

  return (
    <div className="demo-shell">
      <header className="demo-topbar">
        <Brand compact href="/preview" />
        <div className="demo-topbar-actions">
          <span className="demo-preview-label"><Sparkles aria-hidden="true" size={13} /> Clickable preview</span>
          <Link className="demo-exit-link" href="/">Exit preview</Link>
        </div>
      </header>

      <aside aria-label="Preview sections" className="demo-sidebar">
        <p className="demo-nav-label">YOUR LITTLE CORNER</p>
        <nav>
          {pages.map(({ href, label, icon: Icon }) => {
            const active = href === "/preview" ? pathname === href : pathname.startsWith(href);
            return (
              <Link aria-current={active ? "page" : undefined} className="demo-side-link" href={href} key={href}>
                <Icon aria-hidden="true" size={18} strokeWidth={1.7} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="demo-sidebar-note">
          <span aria-hidden="true">✳</span>
          <p>Made for two.<br />Kept to two.</p>
        </div>
      </aside>

      <main className="demo-main">{children}</main>

      <nav aria-label="Preview sections" className="demo-mobile-nav">
        {pages.slice(0, 4).map(({ href, label, icon: Icon }) => {
          const active = href === "/preview" ? pathname === href : pathname.startsWith(href);
          return (
            <Link aria-current={active ? "page" : undefined} href={href} key={href}>
              <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
              <span>{label === "Date ideas" ? "Ideas" : label === "Play together" ? "Play" : label === "Our story" ? "Story" : "Home"}</span>
            </Link>
          );
        })}
        <div className="demo-more-wrap">
          {moreOpen ? (
            <div className="demo-more-menu">
              {pages.slice(4).map(({ href, label, icon: Icon }) => (
                <Link href={href} key={href} onClick={() => setMoreOpen(false)}>
                  <Icon aria-hidden="true" size={17} /> {label}
                </Link>
              ))}
              <Link href="/" onClick={() => setMoreOpen(false)}>Exit preview</Link>
            </div>
          ) : null}
          <button aria-expanded={moreOpen} aria-label="More preview sections" className={isMorePage ? "is-active" : ""} onClick={() => setMoreOpen((open) => !open)} type="button">
            <Ellipsis aria-hidden="true" size={20} />
            <span>More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
