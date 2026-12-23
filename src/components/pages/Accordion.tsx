"use client";

import { useId, useState } from "react";
import type { Faq } from "@/content/help";

export function Accordion({ items }: { items: Faq[] }) {
  const [open, setOpen] = useState(items[0]?.q ?? "");
  const id = useId();
  return (
    <div className="accordion">
      {items.map((item, i) => {
        const isOpen = open === item.q;
        return (
          <div key={item.q} className={isOpen ? "open" : ""}>
            <h3><button type="button" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? "" : item.q)}>{item.q}<svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14" className="v" /><path d="M5 12h14" /></svg></button></h3>
            <div id={`${id}-${i}`} className="answer" inert={!isOpen}><p>{item.a}</p></div>
          </div>
        );
      })}
    </div>
  );
}
