"use client";

import { useId, useState } from "react";
import { Box, place } from "./design";

export type Question = { q: string; a: string };

// Two looks: the large list on the FAQ page and the small one on Contact Us.
const LOOKS = {
  large: { w: 1237, open: 300, closed: 106, gapOpen: 18, gap: 16 },
  small: { w: 1274, open: 148, closed: 92, gapOpen: 14, gap: 14 },
};

/** A list of questions where one is open at a time. The rows slide; nothing jumps. */
export function Questions({ items, look, x, y }: { items: Question[]; look: keyof typeof LOOKS; x: number; y: number }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const { w, open: tall, closed, gapOpen, gap } = LOOKS[look];
  return (
    <Box as="ul" at={[x, y, w]} className={`questions questions-${look}`}>
      {items.map((item, i) => {
        const isOpen = i === open;
        const top = i * (closed + gap) + (open >= 0 && i > open ? tall + gapOpen - closed - gap : 0);
        return (
          <li key={item.q} data-open={isOpen || undefined} className="at question" style={place([0, 0, w, isOpen ? tall : closed], { translate: `0 ${top / 16}rem` })}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={`${id}${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                {item.q}<span aria-hidden>{isOpen ? "–" : "+"}</span>
              </button>
            </h3>
            <p id={`${id}${i}`} hidden={!isOpen}>{item.a}</p>
          </li>
        );
      })}
    </Box>
  );
}
