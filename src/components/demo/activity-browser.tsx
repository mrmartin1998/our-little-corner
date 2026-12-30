"use client";

import { ArrowRight, Check, Clock3, Heart, RotateCw, SlidersHorizontal, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties, type FormEvent } from "react";

import { demoActivities, type DemoActivity } from "@/lib/demo/data";

type SettingFilter = "any" | "indoor" | "outdoor";
type BudgetFilter = "any" | DemoActivity["budget"];
const favoritesKey = "olc-demo-favorites";
const favoritesChangedEvent = "olc-demo-favorites-changed";

function subscribeToFavorites(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(favoritesChangedEvent, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(favoritesChangedEvent, callback);
  };
}

function getFavoritesSnapshot() {
  return window.sessionStorage.getItem(favoritesKey) || "[]";
}

function parseFavoriteIds(snapshot: string) {
  try {
    const parsed: unknown = JSON.parse(snapshot);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function ActivityBrowser() {
  const [setting, setSetting] = useState<SettingFilter>("any");
  const [budget, setBudget] = useState<BudgetFilter>("any");
  const [mood, setMood] = useState("any");
  const [time, setTime] = useState("any");
  const [favoriteOnly, setFavoriteOnly] = useState(false);
  const favoriteSnapshot = useSyncExternalStore(subscribeToFavorites, getFavoritesSnapshot, () => "[]");
  const favorites = parseFavoriteIds(favoriteSnapshot);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [picked, setPicked] = useState<DemoActivity | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  const [planDate, setPlanDate] = useState("");
  const [planMessage, setPlanMessage] = useState("");

  const filtered = demoActivities.filter((activity) => {
    if (setting !== "any" && activity.setting !== setting && activity.setting !== "either") return false;
    if (budget !== "any" && activity.budget !== budget) return false;
    if (mood !== "any" && !activity.moods.includes(mood)) return false;
    if (time !== "any" && activity.minutes > Number(time)) return false;
    if (favoriteOnly && !favorites.includes(activity.id)) return false;
    return true;
  });

  function toggleFavorite(id: string) {
    const next = favorites.includes(id) ? favorites.filter((favorite) => favorite !== id) : [...favorites, id];
    window.sessionStorage.setItem(favoritesKey, JSON.stringify(next));
    window.dispatchEvent(new Event(favoritesChangedEvent));
  }

  function pickQuickly() {
    if (!filtered.length) return;
    setPicked(filtered[Math.floor(Math.random() * filtered.length)]);
    setPlanOpen(false);
    setPlanMessage("");
  }

  function spinWheel() {
    if (!filtered.length || spinning) return;
    const index = Math.floor(Math.random() * filtered.length);
    const selection = filtered[index];
    const slice = 360 / Math.min(filtered.length, 12);
    setWheelRotation((rotation) => rotation + 1800 + slice * index + slice / 2);
    setSpinning(true);
    setPicked(null);
    setPlanOpen(false);
    setPlanMessage("");
    window.setTimeout(() => {
      setPicked(selection);
      setSpinning(false);
    }, 1900);
  }

  function saveMockPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPlanMessage(planDate ? `Lovely. “${picked?.title}” is penciled in for ${new Date(`${planDate}T12:00:00`).toLocaleDateString(undefined, { month: "long", day: "numeric" })}.` : "Choose a day first.");
  }

  const wheelStyle = { transform: `rotate(${wheelRotation}deg)` } as CSSProperties;

  return (
    <div className="activity-layout">
      <section className="roulette-card" aria-labelledby="roulette-title">
        <div className="roulette-copy">
          <p className="eyebrow">A small nudge from the universe</p>
          <h2 id="roulette-title">Let the wheel decide.</h2>
          <p>Pick a setting and mood below, then give it a spin. You can always spin again.</p>
          <div className="roulette-actions">
            <button className="button button-primary" disabled={spinning || filtered.length === 0} onClick={spinWheel} type="button">
              <RotateCw aria-hidden="true" size={15} /> {spinning ? "Choosing…" : "Spin the wheel"}
            </button>
            <button className="button button-secondary" disabled={filtered.length === 0} onClick={pickQuickly} type="button">
              <Sparkles aria-hidden="true" size={15} /> I’m bored
            </button>
          </div>
        </div>
        <div aria-label={spinning ? "Choosing a date idea" : "Decorative date idea wheel"} className={`roulette-wheel-wrap${spinning ? " is-spinning" : ""}`}>
          <span aria-hidden="true" className="wheel-pointer" />
          <div aria-hidden="true" className="roulette-wheel" style={wheelStyle}>
            <div className="wheel-center"><span>our<br />next<br />little thing</span></div>
          </div>
        </div>
        {picked ? (
          <div aria-live="polite" className="wheel-result">
            <div><p className="eyebrow">The wheel picked</p><h3>{picked.title}</h3><p>{picked.description}</p></div>
            <button className="small-action" onClick={() => setPlanOpen((open) => !open)} type="button">{planOpen ? "Close" : "Plan it"} <ArrowRight aria-hidden="true" size={14} /></button>
          </div>
        ) : null}
        {planOpen && picked ? (
          <form className="mock-plan-form" onSubmit={saveMockPlan}>
            <label htmlFor="mock-plan-date">Choose a day (preview only)</label>
            <div><input id="mock-plan-date" onChange={(event) => setPlanDate(event.target.value)} type="date" value={planDate} /><button className="button button-secondary" type="submit">Add to plans</button></div>
            {planMessage ? <p aria-live="polite">{planMessage}</p> : null}
          </form>
        ) : null}
      </section>

      <div className="activity-content-grid">
        <aside aria-label="Filter date ideas" className="activity-filters">
          <div className="filter-heading"><SlidersHorizontal aria-hidden="true" size={17} /><h2>Make it fit</h2></div>
          <label htmlFor="setting-filter">Where?</label>
          <select id="setting-filter" onChange={(event) => setSetting(event.target.value as SettingFilter)} value={setting}>
            <option value="any">Anywhere</option><option value="indoor">At home</option><option value="outdoor">Out and about</option>
          </select>
          <label htmlFor="budget-filter">Budget</label>
          <select id="budget-filter" onChange={(event) => setBudget(event.target.value as BudgetFilter)} value={budget}>
            <option value="any">Any budget</option><option value="free">Free</option><option value="low">A little</option><option value="moderate">Some</option><option value="higher">A treat</option>
          </select>
          <label htmlFor="time-filter">How much time?</label>
          <select id="time-filter" onChange={(event) => setTime(event.target.value)} value={time}>
            <option value="any">Any amount</option><option value="30">30 minutes</option><option value="60">About an hour</option><option value="120">Up to two hours</option>
          </select>
          <label htmlFor="mood-filter">The mood</label>
          <select id="mood-filter" onChange={(event) => setMood(event.target.value)} value={mood}>
            <option value="any">Surprise me</option><option value="playful">Playful</option><option value="cozy">Cozy</option><option value="thoughtful">Thoughtful</option><option value="creative">Creative</option><option value="adventurous">Adventurous</option><option value="spontaneous">Spontaneous</option>
          </select>
          <button aria-pressed={favoriteOnly} className={`filter-favorite${favoriteOnly ? " is-selected" : ""}`} onClick={() => setFavoriteOnly((value) => !value)} type="button">
            <Heart aria-hidden="true" size={15} fill={favoriteOnly ? "currentColor" : "none"} /> Just our favorites
          </button>
          <button className="filter-reset" onClick={() => { setSetting("any"); setBudget("any"); setMood("any"); setTime("any"); setFavoriteOnly(false); }} type="button">Clear filters</button>
        </aside>

        <section aria-labelledby="idea-list-title" className="activity-list-section">
          <div className="demo-section-heading activity-heading"><div><p className="eyebrow">Keep the good ideas close</p><h2 id="idea-list-title">The idea jar</h2></div><span>{filtered.length} {filtered.length === 1 ? "idea" : "ideas"}</span></div>
          {filtered.length ? (
            <div className="activity-card-grid">
              {filtered.map((activity) => (
                <article className="activity-card" key={activity.id}>
                  <div className="activity-card-top"><span className="activity-tag">{activity.setting === "indoor" ? "At home" : activity.setting === "outdoor" ? "Out and about" : "Either"}</span>
                    <button aria-label={`${favorites.includes(activity.id) ? "Remove" : "Add"} ${activity.title} ${favorites.includes(activity.id) ? "from" : "to"} favorites`} aria-pressed={favorites.includes(activity.id)} className={`heart-button${favorites.includes(activity.id) ? " is-favorite" : ""}`} onClick={() => toggleFavorite(activity.id)} type="button"><Heart aria-hidden="true" fill={favorites.includes(activity.id) ? "currentColor" : "none"} size={18} /></button>
                  </div>
                  <h3>{activity.title}</h3><p>{activity.description}</p>
                  <div className="activity-meta"><span><Clock3 aria-hidden="true" size={13} /> {activity.minutes} min</span><span>{activity.budget === "free" ? "Free" : activity.budget === "low" ? "A little spend" : activity.budget === "moderate" ? "Some spend" : "A treat"}</span></div>
                  <button className="activity-choose" onClick={() => { setPicked(activity); setPlanOpen(false); setPlanMessage(""); }} type="button">Choose this <ArrowRight aria-hidden="true" size={14} /></button>
                </article>
              ))}
            </div>
          ) : (
            <div className="activity-empty"><Heart aria-hidden="true" size={21} /><h3>No ideas match just yet.</h3><p>Try clearing a filter or save a few favorites first.</p><button className="button button-secondary" onClick={() => { setSetting("any"); setBudget("any"); setMood("any"); setTime("any"); setFavoriteOnly(false); }} type="button"><Check aria-hidden="true" size={14} /> Clear filters</button></div>
          )}
        </section>
      </div>
      <p className="demo-footnote">These are starter ideas. Places, prices, and opening hours are not looked up or implied.</p>
      <Link className="demo-back-home" href="/preview">Back to our home</Link>
    </div>
  );
}
