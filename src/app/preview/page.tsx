import Link from "next/link";
import { ArrowRight, BookHeart, CalendarDays, ChefHat, Compass, Sparkles } from "lucide-react";

import { QuickPick } from "@/components/demo/quick-pick";

export default function PreviewHomePage() {
  return (
    <div className="demo-page">
      <div className="demo-preview-note"><Sparkles aria-hidden="true" size={15} /> Preview mode · nothing here is connected to an account.</div>

      <header className="demo-home-heading">
        <div>
          <p className="eyebrow">A place for the little things</p>
          <h1>Welcome to your corner.</h1>
          <p>A soft landing spot for whatever you feel like doing together.</p>
        </div>
        <Link className="button button-primary" href="/preview/ideas">What shall we do? <ArrowRight aria-hidden="true" size={16} /></Link>
      </header>

      <section aria-label="A little space for your favorite photo" className="home-memory-banner">
        <div className="home-photo-placeholder">
          <div aria-hidden="true" className="photo-sun" />
          <div aria-hidden="true" className="photo-hills"><span /><span /></div>
          <span className="photo-caption">A favorite photo goes here</span>
        </div>
        <div className="home-memory-copy">
          <p className="eyebrow">Room for your favorite things</p>
          <h2>Made slowly, together.</h2>
          <p>When you are ready, this space can hold little plans, shared recipes, and the moments you want to keep.</p>
          <span className="hand-note">the good stuff lives here</span>
        </div>
        <span aria-hidden="true" className="home-banner-sparkle">✳</span>
      </section>

      <div className="home-columns">
        <section className="demo-paper-card next-plan-card">
          <div className="demo-card-topline"><span className="demo-icon-tile"><CalendarDays aria-hidden="true" size={18} /></span><span className="demo-card-label">ON THE CALENDAR</span></div>
          <h2>Nothing penciled in yet.</h2>
          <p>Pick something you both like, then decide when it feels right.</p>
          <Link className="text-action" href="/preview/ideas">Find a date idea <ArrowRight aria-hidden="true" size={14} /></Link>
        </section>

        <section className="demo-paper-card memory-teaser-card">
          <div className="demo-card-topline"><span className="demo-icon-tile rose"><BookHeart aria-hidden="true" size={18} /></span><span className="demo-card-label">THE MEMORY BOOK</span></div>
          <h2>Your first page is waiting.</h2>
          <p>Add your own notes and photos when you have something you want to keep.</p>
          <Link className="text-action" href="/preview/story">Open our story <ArrowRight aria-hidden="true" size={14} /></Link>
        </section>
      </div>

      <QuickPick />

      <section className="home-bottom-row">
        <div className="demo-section-heading">
          <div><p className="eyebrow">Little corners to explore</p><h2>Pick a page.</h2></div>
          <span>Nothing here needs to be perfect.</span>
        </div>
        <div className="demo-feature-grid">
          <Link className="demo-feature-card" href="/preview/play"><span className="demo-feature-icon lilac"><Sparkles aria-hidden="true" size={18} /></span><strong>Play together</strong><small>Questions, guesses, and tiny challenges</small></Link>
          <Link className="demo-feature-card" href="/preview/kitchen"><span className="demo-feature-icon peach"><ChefHat aria-hidden="true" size={18} /></span><strong>Our kitchen</strong><small>Recipes to make and rate together</small></Link>
          <Link className="demo-feature-card" href="/preview/adventures"><span className="demo-feature-icon green"><Compass aria-hidden="true" size={18} /></span><strong>Little adventures</strong><small>Things you might like to try someday</small></Link>
        </div>
      </section>
    </div>
  );
}
