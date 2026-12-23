"use client";

import { Text, Title, place, type At } from "./design";
import { useTell } from "./Shell";

/** A sealed envelope with a lettered wax seal. It stays shut until the team releases the clue. */
export function Envelope({ at, seal, title }: { at: At; seal: string; title: string }) {
  const tell = useTell();
  return (
    <button type="button" className="at envelope keep" style={place(at)} data-rise onClick={() => tell(`${title} is sealed until the team releases it.`)}>
      <svg className="at" style={place([0, 0, 340, 230])} viewBox="0 0 340 230" fill="none" aria-hidden>
        <path d="M4 8L170 132L336 8" stroke="#c9a27d" strokeWidth="3" />
        <circle cx="170" cy="128" r="40" fill="#a6133a" /><circle cx="170" cy="128" r="30" stroke="#fbe8cf" strokeWidth="2" strokeDasharray="3 5" />
      </svg>
      <span className="at to-centre" style={place([128, 100.2, 84, 52])} aria-hidden><Title as="span" text={seal} size={40} color="#fbe8cf" /></span>
      <Text as="span" at={[0, 182, 340]} size={24} weight={700} align="center" color="#5d1004">{title}</Text>
    </button>
  );
}
