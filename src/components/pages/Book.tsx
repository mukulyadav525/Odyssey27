"use client";

import { useState } from "react";
import { pinned, signatures } from "@/content/play";
import { Draft } from "../Page";
import { Word } from "../Word";

/** The guestbook. A new note is shown on this page only and disappears on reload. */
export function Book() {
  const [mine, setMine] = useState<{ text: string; from: string; tone: string }[]>([]);
  const [error, setError] = useState("");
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
            setMine([{ text, from, tone: "gold" }, ...mine]);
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
          <p className="small">{mine.length ? "Pinned below on your screen only. The guestbook is not connected yet, so it was not saved." : "We read notes before they go up."}</p>
        </form>
      </div>
      <ul className="wrap pins" aria-live="polite">
        {[...mine, ...pinned].map((note, i) => <li key={note.from + note.text} className={`pin-${note.tone} ${i < mine.length ? "pin-new" : ""}`}><p>{note.text}</p><cite>{note.from}</cite></li>)}
      </ul>
      <div className="wrap"><Draft>Sample notes, to be replaced by real ones.</Draft></div>
    </>
  );
}
