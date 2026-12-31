"use client";

import { useState } from "react";
import { clues } from "@/content/functions";
import { Word } from "@/components/Word";

/** Three sealed clues. Opening one lifts the flap and shows its note. */
export function Envelopes() {
  const [opened, setOpened] = useState<string[]>([]);
  return (
    <div className="envelopes">
      {clues.map((clue) => {
        const isOpen = opened.includes(clue.seal);
        return (
          <button
            key={clue.seal}
            type="button"
            className={`envelope ${isOpen ? "opened" : ""}`}
            aria-expanded={isOpen}
            onClick={() => setOpened(isOpen ? opened.filter((seal) => seal !== clue.seal) : [...opened, clue.seal])}
          >
            <span className="env-note" aria-hidden={!isOpen}>{clue.text}</span>
            <span className="env-front" />
            <span className="env-flap"><span className="env-seal"><Word text={clue.seal} still /></span></span>
            <span className="env-name">{clue.title}</span>
          </button>
        );
      })}
    </div>
  );
}
