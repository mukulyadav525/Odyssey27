"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";

const UNITS = [["days", 86_400_000], ["hours", 3_600_000], ["minutes", 60_000], ["seconds", 1000]] as const;

/** The countdown board. It stays sealed until `startsAt` in site.ts is filled in, then it runs. */
export function Countdown() {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    if (!site.startsAt) return;
    const read = () => setLeft(Math.max(0, Date.parse(site.startsAt) - Date.now()));
    read();
    const timer = setInterval(read, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="count">
      <p className="count-title">{site.startsAt ? site.dates : "Dates revealing soon"}</p>
      <dl aria-hidden={left === null}>
        {UNITS.map(([name, size], i) => {
          const value = left === null ? "??" : String(Math.floor((i ? left % UNITS[i - 1][1] : left) / size)).padStart(2, "0");
          return <div key={name}><dt>{name}</dt><dd>{value}</dd></div>;
        })}
      </dl>
    </div>
  );
}
