"use client";

import { ArrowRight, CalendarDays, Compass, MapPinned, Plus, Sparkles } from "lucide-react";
import { useState, type FormEvent } from "react";

import { demoAdventureIdeas } from "@/lib/demo/data";

type AdventureStatus = "want" | "planned" | "done";
type Adventure = (typeof demoAdventureIdeas)[number] & { status: AdventureStatus };
type PlannedThing = { id: number; title: string; date: string };

const adventureCategories = ["All", "At home", "Food", "Outdoors", "Travel", "Learning"];

export function AdventureBoard() {
  const [ideas, setIdeas] = useState<Adventure[]>(demoAdventureIdeas.map((item) => ({ ...item, status: "want" })));
  const [plans, setPlans] = useState<PlannedThing[]>([]);
  const [category, setCategory] = useState("All");
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("At home");
  const [newNote, setNewNote] = useState("");
  const [planTarget, setPlanTarget] = useState<{ id: string; title: string } | null>(null);
  const [planDate, setPlanDate] = useState("");

  const visibleIdeas = ideas.filter((item) => category === "All" || item.category === category);

  function addIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim()) return;
    setIdeas((current) => [...current, { id: `preview-${Date.now()}`, title: newTitle.trim(), category: newCategory, note: newNote.trim(), status: "want" }]);
    setNewTitle("");
    setNewNote("");
    setAddOpen(false);
  }

  function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!planTarget || !planDate) return;
    setPlans((current) => [...current, { id: Date.now(), title: planTarget.title, date: planDate }].sort((a, b) => a.date.localeCompare(b.date)));
    setIdeas((current) => current.map((item) => item.id === planTarget.id ? { ...item, status: "planned" } : item));
    setPlanTarget(null);
    setPlanDate("");
  }

  function changeStatus(id: string, status: AdventureStatus) {
    setIdeas((current) => current.map((item) => item.id === id ? { ...item, status } : item));
  }

  return (
    <div className="adventure-layout">
      <section className="adventure-welcome"><span aria-hidden="true" className="adventure-map-doodle"><MapPinned size={30} strokeWidth={1.4} /><i>✳</i></span><div><p className="eyebrow">A list with no rush</p><h2>Small plans count as adventures.</h2><p>Keep the things you are curious about. There is no deadline and no pressure to say yes to everything.</p></div><button className="button button-secondary" onClick={() => setAddOpen((open) => !open)} type="button"><Plus aria-hidden="true" size={15} /> Add an idea</button></section>

      {addOpen ? <form className="adventure-add-form" onSubmit={addIdea}><div className="demo-section-heading"><div><p className="eyebrow">Something you might like</p><h2>Add to the list.</h2></div><span>Preview only · not saved</span></div><label htmlFor="adventure-title">The idea</label><input id="adventure-title" maxLength={160} onChange={(event) => setNewTitle(event.target.value)} placeholder="A thing to do together" required value={newTitle} /><label htmlFor="adventure-category">A little category</label><select id="adventure-category" onChange={(event) => setNewCategory(event.target.value)} value={newCategory}>{adventureCategories.slice(1).map((item) => <option key={item}>{item}</option>)}</select><label htmlFor="adventure-note">Note (optional)</label><textarea id="adventure-note" maxLength={500} onChange={(event) => setNewNote(event.target.value)} placeholder="Any little details to remember?" value={newNote} /><button className="button button-primary" type="submit">Add this idea</button></form> : null}

      <div className="adventure-board-grid">
        <section aria-labelledby="bucket-title" className="bucket-paper">
          <div className="demo-section-heading"><div><p className="eyebrow">Things to try, places to go</p><h2 id="bucket-title">The someday list</h2></div><span>{ideas.length} ideas</span></div>
          <div className="category-chip-row bucket-filter">{adventureCategories.map((item) => <button aria-pressed={category === item} className={category === item ? "category-chip is-selected" : "category-chip"} key={item} onClick={() => setCategory(item)} type="button">{item}</button>)}</div>
          <div className="bucket-item-list">{visibleIdeas.map((item) => <article className={`bucket-item${item.status === "done" ? " is-done" : ""}`} key={item.id}><span aria-hidden="true" className="bucket-pin">✳</span><div className="bucket-item-copy"><div className="bucket-item-meta"><span>{item.category}</span>{item.status === "planned" ? <span className="bucket-status">On the calendar</span> : item.status === "done" ? <span className="bucket-status">Done</span> : null}</div><h3>{item.title}</h3><p>{item.note}</p><div className="bucket-item-actions">{item.status === "want" ? <button className="text-action" onClick={() => { setPlanTarget({ id: item.id, title: item.title }); setPlanDate(""); }} type="button">Put on the calendar <CalendarDays aria-hidden="true" size={14} /></button> : <button className="text-action" onClick={() => changeStatus(item.id, item.status === "planned" ? "done" : "want")} type="button">{item.status === "planned" ? "Mark as done" : "Move back to someday"} <ArrowRight aria-hidden="true" size={14} /></button>}</div></div></article>)}</div>
          {visibleIdeas.length === 0 ? <div className="adventure-empty"><Sparkles aria-hidden="true" size={18} /><p>No ideas in this corner yet. Add one whenever it comes to you.</p></div> : null}
        </section>

        <aside aria-labelledby="plans-title" className="plan-board">
          <div className="demo-section-heading"><div><p className="eyebrow">Only the ones you choose</p><h2 id="plans-title">On the calendar</h2></div><CalendarDays aria-hidden="true" size={18} /></div>
          {plans.length ? <ol className="mock-plan-list">{plans.map((plan) => <li key={plan.id}><span className="mock-plan-date">{new Date(`${plan.date}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><div><strong>{plan.title}</strong><small>Preview plan · not saved</small></div></li>)}</ol> : <div className="plan-empty"><span aria-hidden="true">☼</span><h3>Nothing booked.</h3><p>That is not a problem. There is always room to decide later.</p></div>}
          <div className="plan-board-footnote"><Compass aria-hidden="true" size={15} /><span>Ideas only become plans when you choose a day.</span></div>
        </aside>
      </div>

      {planTarget ? <div className="demo-modal-backdrop" onClick={() => setPlanTarget(null)} role="presentation"><form aria-labelledby="plan-modal-title" className="demo-modal" onClick={(event) => event.stopPropagation()} onSubmit={createPlan}><button aria-label="Close plan form" className="demo-modal-close" onClick={() => setPlanTarget(null)} type="button">×</button><p className="eyebrow">Make a little plan</p><h2 id="plan-modal-title">{planTarget.title}</h2><label htmlFor="plan-date">Choose a day</label><input id="plan-date" onChange={(event) => setPlanDate(event.target.value)} required type="date" value={planDate} /><button className="button button-primary" type="submit">Add to the calendar <ArrowRight aria-hidden="true" size={14} /></button></form></div> : null}
      <p className="demo-footnote">This board is temporary preview state. No plans or ideas are saved or sent anywhere.</p>
    </div>
  );
}
