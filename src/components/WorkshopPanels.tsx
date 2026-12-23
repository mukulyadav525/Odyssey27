"use client";

import { useState } from "react";
import { workshops } from "@/content/functions";
import { Box, Button, fit, place, Text, Title } from "./design";

const TONES: Record<string, { bg: string; ink: string; label: string; button: [string, string] }> = {
  gold: { bg: "#f0a93b", ink: "#5d1004", label: "#a6133a", button: ["#5d1004", "#fbe8cf"] },
  rani: { bg: "#a6133a", ink: "#fff3dc", label: "#f0a93b", button: ["#fbe8cf", "#5d1004"] },
  cream: { bg: "#fbe8cf", ink: "#5d1004", label: "#a6133a", button: ["#5d1004", "#fbe8cf"] },
  indigo: { bg: "#302849", ink: "#fff3dc", label: "#f0a93b", button: ["#fbe8cf", "#5d1004"] },
  maroon: { bg: "#5d1004", ink: "#f0a93b", label: "#f0a93b", button: ["#fbe8cf", "#5d1004"] },
};

/** Five panels: one open, four folded. Opening one folds the last. */
export function WorkshopPanels() {
  const [open, setOpen] = useState(0);
  return (
    <div className="panels">
      {workshops.map((item, i) => {
        const tone = TONES[item.tone];
        const isOpen = i === open;
        const x = 163 + i * 171 + (i > open ? 747 : 0);
        return (
          <article key={item.name} className="at panel" data-open={isOpen || undefined} style={place([x, 620, isOpen ? 900 : 159, 860], { background: tone.bg, color: tone.ink })}>
            <div className="panel-open" inert={!isOpen}>
              <img className="at cover-fit" style={place([470, 0, 430, 860])} src="/img/art.webp" alt="" />
              <Title text={item.name} at={[44, 93]} size={fit(item.name, 100, 400)} color={tone.ink} />
              <Text at={[50, 225, 380]} size={30} weight={500} color={tone.ink}>{item.text}</Text>
              {[["When", item.when], ["Where", "To be announced"], ["Bring", item.bring]].map(([label, value], n) => (
                <Box key={label} at={[50, 450 + n * 92, 390, 66]}>
                  <Text as="div" at={[0, 0]} size={22} weight={700} color={tone.label}>{label}</Text>
                  <Text as="div" at={[0, 30]} size={26} weight={700} color={tone.ink} className="nowrap">{value}</Text>
                </Box>
              ))}
              <Button at={[50, 748, 259, 81]} size={28} bg={tone.button[0]} color={tone.button[1]} href="/my-registrations">Save my seat</Button>
            </div>
            <button type="button" className="panel-closed" inert={isOpen} aria-label={`Open ${item.name}`} onClick={() => setOpen(i)}>
              <svg className="at" style={place([51, 32, 56, 56])} viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><circle cx="28" cy="28" r="26.5" /><path d="M28 16V40M16 28H40" /></svg>
              <span className="at panel-name" style={place([16, 800])}><Title as="span" text={item.name} size={118.5} color={tone.ink} /></span>
            </button>
          </article>
        );
      })}
    </div>
  );
}
