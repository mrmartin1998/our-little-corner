"use client";

import { BookHeart, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";

type MemoryNote = { id: number; title: string; note: string; date: string };

export function MemoryNotes() {
  const [notes, setNotes] = useState<MemoryNote[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");

  function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !note.trim()) return;
    setNotes((current) => [{ id: Date.now(), title: title.trim(), note: note.trim(), date }, ...current]);
    setTitle("");
    setNote("");
    setDate("");
    setOpen(false);
  }

  return (
    <div className="memory-book-layout">
      <section className="story-intro-sheet">
        <div className="story-stamp" aria-hidden="true"><BookHeart size={23} strokeWidth={1.4} /></div>
        <p className="eyebrow">A scrapbook with room to grow</p>
        <h2>Your story belongs to you.</h2>
        <p>Start wherever you like: a small moment, an ordinary Tuesday, a recipe that turned out better than expected. Add only what you want to keep.</p>
        <button className="button button-primary" onClick={() => setOpen((value) => !value)} type="button"><Plus aria-hidden="true" size={15} /> {open ? "Close note" : "Write a little note"}</button>
      </section>

      {open ? (
        <form className="memory-note-form" onSubmit={addNote}>
          <div className="demo-section-heading"><div><p className="eyebrow">Your words, your call</p><h2>Add a page.</h2></div><span>Preview only · not saved</span></div>
          <label htmlFor="memory-title">A little title</label><input id="memory-title" maxLength={100} onChange={(event) => setTitle(event.target.value)} placeholder="What do you want to remember?" required value={title} />
          <label htmlFor="memory-note">The note</label><textarea id="memory-note" maxLength={2000} onChange={(event) => setNote(event.target.value)} placeholder="Write a few words in your own voice…" required value={note} />
          <label htmlFor="memory-date">Date (optional)</label><input id="memory-date" onChange={(event) => setDate(event.target.value)} type="date" value={date} />
          <button className="button button-primary" type="submit">Add to this preview</button>
        </form>
      ) : null}

      <section aria-labelledby="story-timeline-title" className="story-timeline-section">
        <div className="demo-section-heading"><div><p className="eyebrow">The pages you choose to keep</p><h2 id="story-timeline-title">A timeline in the making</h2></div><span>{notes.length ? `${notes.length} ${notes.length === 1 ? "page" : "pages"}` : "No dates assumed"}</span></div>
        {notes.length ? (
          <ol className="story-timeline">
            {notes.map((item) => <li className="story-timeline-entry" key={item.id}><span aria-hidden="true" className="timeline-dot" /><article><div className="story-entry-meta"><span>{item.date ? new Date(`${item.date}T12:00:00`).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "A note without a date"}</span><button aria-label={`Remove ${item.title}`} className="icon-button" onClick={() => setNotes((current) => current.filter((entry) => entry.id !== item.id))} type="button"><Trash2 aria-hidden="true" size={15} /></button></div><h3>{item.title}</h3><p>{item.note}</p></article></li>)}
          </ol>
        ) : (
          <div className="story-empty-page"><div aria-hidden="true" className="empty-page-doodle"><span /><span /><span /><i>✳</i></div><h3>The first chapter is yours to write.</h3><p>There are no example memories here. Add a real note when you feel like it.</p><button className="text-action" onClick={() => setOpen(true)} type="button">Write the first page <Plus aria-hidden="true" size={14} /></button></div>
        )}
      </section>
      <p className="demo-footnote">Anything you type here stays in this page’s temporary preview state. No notes or photos are uploaded.</p>
    </div>
  );
}
