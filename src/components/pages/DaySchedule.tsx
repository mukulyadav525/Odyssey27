"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { days, partOfDay, running } from "@/content/events";
import { categoryOf } from "@/content/functions";
import { Filters } from "../Filters";
import { Name } from "../Name";

export function DaySchedule() {
  const [name, setName] = useState<string>(days[0].name);
  const current = days.find((item) => item.name === name) ?? days[0];
  const sessions = running(current.day);
  const parts = (["Morning", "Afternoon", "Evening"] as const)
    .map((part) => ({ part, sessions: sessions.filter(({ session }) => partOfDay(session.from) === part) }))
    .filter((item) => item.sessions.length > 0);
  const choose = (next: string) => {
    setName(next);
    // Changing the day half-way down starts the new day from its top.
    const list = document.querySelector(".day-list");
    if (list && list.getBoundingClientRect().top < 0) list.scrollIntoView();
  };
  return (
    <div className="wrap day-list">
      <div className="day-bar">
        <h2>{current.name}<span>{sessions.length} sessions</span></h2>
        <Filters label="Day" options={days.map((item) => item.name)} value={name} onChange={choose} />
      </div>
      <div key={name}>
        {parts.map(({ part, sessions: inPart }) => (
          <section key={part} className="day-part" aria-label={`${current.name}, ${part.toLowerCase()}`}>
            <h3>{part}</h3>
            <ol className="slots">
              {inPart.map(({ event, session }) => {
                const category = categoryOf(event);
                return (
                  <li key={event.slug + session.from}>
                    <Link href={`/events/${event.slug}`} className="slot" style={{ "--tone": category.tone } as CSSProperties}>
                      <span className="slot-time"><strong>{session.from}</strong><span>to {session.to}</span></span>
                      <span className="slot-main">
                        <span className="slot-title"><Name text={event.name} /></span>
                        <span>{event.line}</span>
                        <span className="slot-tags"><span className="slot-kind">{category.name}</span><span>{session.venue}</span></span>
                      </span>
                      <span className="slot-pic"><img src={category.picture} alt="" loading="lazy" /></span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
