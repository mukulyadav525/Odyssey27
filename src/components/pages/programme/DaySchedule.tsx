"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { days, partOfDay, running, type FestEvent } from "@/content/events";
import { categoryOf } from "@/content/functions";
import { prefersStill } from "@/lib/hooks";
import { Name } from "@/components/Name";

export function DaySchedule({ events }: { events: FestEvent[] }) {
  const [day, setDay] = useState<1 | 2>(1);
  const top = useRef<HTMLDivElement>(null);
  const [part, setPart] = useState("All day");
  const sessions = running(day, events);
  const parts = ["All day", ...new Set(sessions.map(({ session }) => partOfDay(session.from)))];
  const slots = sessions.filter(({ session }) => part === "All day" || partOfDay(session.from) === part);

  const choose = (next: 1 | 2, time = "All day") => {
    setDay(next);
    setPart(time);
    const box = top.current?.getBoundingClientRect();
    // A new choice made halfway down starts from its first event.
    if (box && box.top < 0) scrollTo({ top: scrollY + box.top, behavior: prefersStill() ? "instant" : "smooth" });
  };

  return (
    <div className="wrap" ref={top}>
      <div className="day-bar">
        <h2 aria-live="polite">Day {day}</h2>
        <div className="pills day-parts" role="group" aria-label="Time of day">
          {parts.map((item) => <button key={item} type="button" className="pill" aria-pressed={item === part} onClick={() => choose(day, item)}>{item}</button>)}
        </div>
        <div className="pills" role="group" aria-label="Day">
          {days.map((item) => <button key={item.day} type="button" className="pill" aria-pressed={item.day === day} onClick={() => choose(item.day)}>{item.name}</button>)}
        </div>
      </div>
      <ol className="slots" key={day + part}>
        {slots.map(({ event, session }) => {
          const category = categoryOf(event);
          return (
            <li key={session.id ?? event.slug + session.from}>
              <Link href={`/events/${event.slug}`} className={`slot tone-${category.tone}`}>
                <span className="slot-pic"><img src={category.picture} alt="" loading="lazy" /></span>
                <span className="slot-main">
                  <span className="label"><span className="tag tone-tag">{event.kind}</span> {session.venue}</span>
                  <span className="slot-title"><Name text={event.name} /></span>
                  <span>{session.isCancelled ? "Cancelled" : event.line}</span>
                </span>
                <span className="slot-time">
                  <small>Day {day}, {partOfDay(session.from).toLowerCase()}</small>
                  <strong>{session.from}</strong>
                  <span>to {session.to}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
