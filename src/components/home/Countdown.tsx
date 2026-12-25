"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

const START = Date.parse(site.startsAt), END = Date.parse(site.endsAt);
const SEALED = Number.isNaN(START);
const UNITS = ["days", "hours", "minutes", "seconds"];

/**
 * Days, hours, minutes and seconds to the first event, one on each plate. Screen readers get one plain sentence.
 * It stays sealed until `startsAt` in site.ts is filled in, then it runs by itself.
 */
export function Countdown() {
  // The time is only known in the browser, so the plates keep their place, unseen, until then.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (SEALED) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now !== null && now >= END) return null;
  if (now !== null && now >= START) return <p className="count-on">The wedding is on. Come on in.</p>;

  const left = SEALED ? 0 : Math.max(0, Math.floor((START - (now ?? START)) / 1000));
  const days = Math.floor(left / 86_400);
  const values = [days, Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60];
  return (
    <div className="count" style={!SEALED && now === null ? { visibility: "hidden" } : undefined}>
      {SEALED ? <p className="count-title">Dates revealing soon</p> : (
        <p className="sr">{days === 0 ? "The wedding starts in less than a day." : `${days} ${days === 1 ? "day" : "days"} to the wedding.`}</p>
      )}
      <div className="count-plates" aria-hidden>
        {UNITS.map((unit, i) => (
          <div key={unit} className="count-plate">
            <strong>{SEALED ? "??" : String(values[i]).padStart(2, "0")}</strong>
            <span>{!SEALED && values[i] === 1 ? unit.slice(0, -1) : unit}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
