"use client";

import Link from "next/link";
import { useState } from "react";
import { announcements } from "@/content/fest";
import { Filters } from "../Filters";
import { NotSent } from "../Form";

export function News() {
  const [kind, setKind] = useState("All");
  const kinds = ["All", ...new Set(announcements.items.map((item) => item.kind))];
  const items = announcements.items.filter((item) => kind === "All" || item.kind === kind);
  return (
    <div className="wrap">
      <Filters label="Show news about" options={kinds} value={kind} onChange={setKind} className="filters-left" />
      <div className="news">
        <article className="stamp news-pinned">
          <div className="cream">
            <span className="tag">Pinned</span>
            <img src="/img/roofs.webp" alt="" />
            <h2 className="big">{announcements.pinned.title}</h2>
            <p>{announcements.pinned.text}</p>
            <Link className="btn btn-maroon" href="/schedule">See the schedule</Link>
          </div>
        </article>
        <div className="news-list">
          {items.map((item) => (
            <Link key={item.title} href={item.href} className="card maroon">
              <span className="tag">{item.kind}</span>
              <h3 className="mid">{item.title}</h3>
              <p>{item.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

/** One email box with a button. Used for news and the artist reveal. `folded` shows only the button until it is pressed. */
export function EmailBox({ button, tone = "gold", folded = false }: { button: string; tone?: "gold" | "cream"; folded?: boolean }) {
  const [state, setState] = useState<"" | "bad" | "done">("");
  const [open, setOpen] = useState(!folded);
  if (!open) return <button type="button" className={`btn btn-big btn-${tone}`} onClick={() => setOpen(true)}>{button}</button>;
  return (
    <form
      className="email-box"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const value = String(new FormData(event.currentTarget).get("email"));
        setState(/^\S+@\S+\.\S+$/.test(value) ? "done" : "bad");
      }}
    >
      <input className="text-input" type="email" name="email" placeholder="you@example.com" aria-label="Email address" autoFocus={folded} aria-invalid={state === "bad" || undefined} />
      <button type="submit" className={`btn btn-${tone}`}>{button}</button>
      <div role="status">
        {state === "bad" && <p className="label">Check the email address.</p>}
        {state === "done" && <NotSent />}
      </div>
    </form>
  );
}
