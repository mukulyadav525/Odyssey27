"use client";

import { useEffect, useState } from "react";
import { hunt } from "@/content/play";
import { Draft } from "../Page";

// Where each stop sits on the map, in a 600 x 540 box.
const SPOTS = [[90, 444], [198, 336], [126, 198], [282, 120], [372, 264], [498, 180]];
const LEGS = ["M90 444C140 428 196 396 198 336", "M198 336C188 288 118 262 126 198", "M126 198C140 146 214 118 282 120", "M282 120C352 126 316 262 372 264", "M372 264C440 272 482 232 498 180", "M498 180C508 150 502 110 498 78"];
const TOTAL = SPOTS.length;

/** Six stops, six clues. Works in the page only: nothing is saved. */
export function Hunt() {
  const [clue, setClue] = useState(hunt.startAt);
  const [message, setMessage] = useState("");
  const [wait, setWait] = useState(20);
  const done = clue > TOTAL;
  const current = hunt.clues[clue];

  useEffect(() => {
    if (wait <= 0 || done) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait, done]);

  return (
    <div className="wrap hunt" id="hunt">
      <div className="hunt-map">
        <svg viewBox="0 0 600 540" role="img" aria-label={done ? "Hunt map: all six stops found" : `Hunt map: ${clue - 1} of ${TOTAL} stops found`}>
          {LEGS.map((leg, i) => <path key={leg} d={leg} className={i < clue - 1 ? "leg found" : "leg"} />)}
          <path d="M481 61l34 34M515 61l-34 34" className={`hunt-x ${done ? "found" : ""}`} />
          {SPOTS.map(([x, y], i) => {
            const number = i + 1;
            const state = number < clue ? "found" : number === clue ? "now" : "locked";
            const side = i === 1 ? { x: x + 40, y: y + 6, textAnchor: "start" as const } : { x, y: y + 46, textAnchor: "middle" as const };
            return (
              <g key={number} className={`hunt-stop ${state}`}>
                <circle cx={x} cy={y} r="24" />
                {state === "found" ? <path d={`M${x - 9} ${y + 1}l7 7 12-14`} /> : <text x={x} y={y + 7} textAnchor="middle" className="n">{number}</text>}
                <text {...side}>{state === "locked" ? "Locked" : hunt.stops[i] === "Locked" ? "Found" : hunt.stops[i]}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <section className="card cream stack hunt-card" aria-live="polite">
        {done ? (
          <>
            <span className="tag">All six found</span>
            <p className="big">You found the shoes. Now name your price.</p>
            <img src="/img/juti.svg" alt="The groom’s shoe" />
            <button type="button" className="btn btn-maroon" onClick={() => { setClue(hunt.startAt); setMessage(""); setWait(20); }}>Play again</button>
          </>
        ) : (
          <>
            <span className="tag tag-rani">Clue {clue} of {TOTAL}</span>
            <p className="big" key={clue}>“{current.text}”</p>
            <p>{wait > 0 ? `Hint opens in ${wait} seconds` : `Hint: ${current.hint}`}</p>
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                const guess = String(new FormData(event.currentTarget).get("code")).trim().toUpperCase();
                if (guess === current.code) { event.currentTarget.reset(); setClue(clue + 1); setMessage(""); setWait(20); }
                else setMessage(guess.length === 4 ? "Not that one. Look again." : "The code is four letters.");
              }}
            >
              <label className="label" htmlFor="code">Code you found</label>
              <input id="code" name="code" className="text-input" placeholder="Four letters" maxLength={4} autoComplete="off" aria-invalid={message ? true : undefined} />
              {message && <p className="field-error">{message}</p>}
              <button type="submit" className="btn btn-maroon">{clue < TOTAL ? `Unlock clue ${clue + 1}` : "Claim the shoes"}</button>
            </form>
            <Draft>To try it now, enter {current.code}</Draft>
          </>
        )}
      </section>
    </div>
  );
}
