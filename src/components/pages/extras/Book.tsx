"use client";

import { useEffect, useState } from "react";
import { pinned, signatures } from "@/content/play";
import { showerFrom } from "@/components/Motion";
import { Draft } from "@/components/Page";
import { Word } from "@/components/Word";

type Note = { text: string; from: string; tone: string };
const KEPT = "odyssey-guestbook";

/** The guestbook. A visitor's own notes are kept in their browser only. */
export function Book() {
  const [mine, setMine] = useState<Note[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEPT) ?? "[]");
      if (Array.isArray(kept)) setMine(kept.filter((note) => typeof note?.text === "string" && typeof note?.from === "string"));
    } catch {}
  }, []);
  return (
    <>
      <div className="book">
        <div className="book-page">{signatures.map((note) => <blockquote key={note.from}><p>{note.text}</p><cite>{note.from}</cite></blockquote>)}</div>
        <form
          className="book-page" noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const text = String(data.get("note")).trim(), from = String(data.get("name")).trim();
            if (!text || !from) return setError(text ? "Add your name or a nickname." : "Write something first.");
            const notes = [{ text, from, tone: "gold" }, ...mine].slice(0, 6);
            setMine(notes);
            try { localStorage.setItem(KEPT, JSON.stringify(notes)); } catch {}
            showerFrom((event.nativeEvent as SubmitEvent).submitter);
            setError("");
            event.currentTarget.reset();
          }}
        >
          <h2><Word text="your turn" still /></h2>
          <label htmlFor="note" className="hand">Dear Odyssey,</label>
          <textarea id="note" name="note" rows={4} maxLength={140} />
          <label className="label" htmlFor="signed">Your name</label>
          <div className="book-sign"><input id="signed" name="name" className="text-input" placeholder="Name or nickname" maxLength={40} /><button type="submit" className="btn btn-rani">Sign it</button></div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <p className="small">{mine.length ? "Pinned below. Only you can see it for now, because the guestbook is not connected yet." : "We read notes before they go up."}</p>
        </form>
      </div>
      <ul className="wrap pins" aria-live="polite">
        {[...mine, ...pinned].map((note, i) => <li key={note.from + note.text} className={`pin-${note.tone} ${i < mine.length ? "pin-new" : ""}`}><p>{note.text}</p><cite>{note.from}</cite></li>)}
      </ul>
      <div className="wrap"><Draft>Sample notes, to be replaced by real ones.</Draft></div>
    </>
  );
}
