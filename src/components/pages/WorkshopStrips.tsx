"use client";

import { useState, type CSSProperties } from "react";
import { workshops } from "@/content/functions";
import { DemoButton } from "../Form";
import { Name } from "../Name";

const PICTURES: Record<string, string> = { mehendi: "/img/art.webp", dhol: "/img/music.webp", bhangra: "/img/dance.webp", rangoli: "/img/art.webp", "safa tying": "/img/music.webp" };

/** Five strips. The chosen one slides open and the others make room. */
export function WorkshopStrips() {
  const [open, setOpen] = useState(0);
  return (
    <div className="wrap strips">
      {workshops.map((item, i) => (
        <section key={item.name} className={`wstrip ${item.tone} ${i === open ? "open" : ""}`} style={{ "--i": i, "--after": i > open ? 1 : 0 } as CSSProperties}>
          <button type="button" className="wstrip-tab" aria-expanded={i === open} aria-controls={`workshop-${i}`} onClick={() => setOpen(i)}>
            <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="10" /><path d="M12 7.5v9M7.500 12h9" /></svg>
            <Name text={item.name} />
          </button>
          <div className="wstrip-body" id={`workshop-${i}`} inert={i !== open}>
            <div className="stack">
              <h2><Name text={item.name} /></h2>
              <p>{item.text}</p>
              <dl><dt>When</dt><dd>{item.when}</dd><dt>Where</dt><dd>To be announced</dd><dt>Bring</dt><dd>{item.bring}</dd></dl>
              <DemoButton className="btn btn-maroon" what="Workshop seats are not open yet, so nothing was booked.">Save my seat</DemoButton>
            </div>
            <img src={PICTURES[item.name]} alt="" />
          </div>
        </section>
      ))}
    </div>
  );
}
