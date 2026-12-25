"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

const START = Date.parse(site.startsAt), END = Date.parse(site.endsAt);

/** Days, hours, minutes and seconds to the first event, one on each plate. Screen readers get one plain sentence. */
export function Countdown() {
  // The time is only known in the browser, so the plates keep their place, unseen, until then.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (now !== null && now >= END) return null;
  if (now !== null && now >= START) return <p className="count-on">The wedding is on. Come on in.</p>;

  const left = Math.max(0, Math.floor((START - (now ?? START)) / 1000));
  const days = Math.floor(left / 86_400);
  const plates = [
    { name: "days", value: days },
    { name: "hours", value: Math.floor(left / 3600) % 24 },
    { name: "minutes", value: Math.floor(left / 60) % 60 },
    { name: "seconds", value: left % 60 },
  ];
  return (
    <div className="count" style={now === null ? { visibility: "hidden" } : undefined}>
      <p className="sr">{days === 0 ? "The wedding starts in less than a day." : `${days} ${days === 1 ? "day" : "days"} to the wedding.`}</p>
      <div className="count-plates" aria-hidden>
        {plates.map((plate) => (
          <div key={plate.name} className="count-plate">
            <strong>{String(plate.value).padStart(2, "0")}</strong>
            <span>{plate.value === 1 ? plate.name.slice(0, -1) : plate.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
