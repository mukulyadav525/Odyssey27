"use client";

import { backend } from "@/lib/fest/backend";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { announcements } from "@/content/fest";
import { Filters } from "../Filters";

export function News() {
  const [kind, setKind] = useState("All");
  const kinds = ["All", ...new Set(announcements.items.map((item) => item.kind))];
  const items = announcements.items.filter((item) => kind === "All" || item.kind === kind);
  return (
    <div className="wrap">
      <Filters label="Show news about" options={kinds} value={kind} onChange={setKind} className="filters-left" />
      <div className="news">
        <article className="stamp-cream news-pinned">
          <div>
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
export function EmailBox({ button, tone = "gold", folded = false, mode = "subscribe" }: {
  button: string; tone?: "gold" | "cream" | "maroon"; folded?: boolean; mode?: "subscribe" | "unsubscribe";
}) {
  const [open, setOpen] = useState(!folded);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const unsubscribing = mode === "unsubscribe";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    setError("");
    setDone(false);
    setSending(true);
    const failureMessage = `Could not ${mode}. Try again.`;
    try {
      const response = await fetch(`${backend}/api/v1/newsletter${unsubscribing ? "/unsubscribe" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
        signal: AbortSignal.timeout(12000),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.errors?.find(({ path }: { path: string }) => path === "email")?.message
          ?? result.message ?? failureMessage);
        return;
      }
      form.reset();
      setDone(true);
    } catch {
      setError(failureMessage);
    } finally {
      setSending(false);
    }
  }

  if (!open) return <button type="button" className={`btn btn-big btn-${tone}`} onClick={() => setOpen(true)}>{button}</button>;
  return (
    <form className="email-box" method="post" onSubmit={submit}>
      {folded && <div>Get Odyssey updates by email, including artist reveals.</div>}
      <input className="text-input" type="email" name="email" autoComplete="email" maxLength={254} required
        placeholder="you@example.com" aria-label="Email address" autoFocus={folded} readOnly={sending}
        onInput={() => { setError(""); setDone(false); }} />
      <button type="submit" className={`btn btn-${tone}`} disabled={sending}>{sending ? "Please wait…" : button}</button>
      <div role="status">
        {error && <p>{error}</p>}
        {done && <p>{unsubscribing ? "This address is off the newsletter list." : "You’re subscribed."}</p>}
      </div>
    </form>
  );
}
