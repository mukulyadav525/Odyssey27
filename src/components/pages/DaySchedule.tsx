"use client";

import Link from "next/link";
import { useState } from "react";
import { days, running } from "@/content/events";
import { categoryOf } from "@/content/functions";
import { Filters } from "../Filters";
import { Word } from "../Word";

export function DaySchedule() {
  const [name, setName] = useState<string>(days[0].name);
  const current = days.find((item) => item.name === name) ?? days[0];
  return (
    <div className="wrap">
      <Filters label="Day" options={days.map((item) => item.name)} value={name} onChange={setName} />
      <ol className="slots" key={name}>
        {running(current.day).map(({ event, session }) => (
          <li key={event.slug + session.from}>
            <Link href={`/events/${event.slug}`} className="slot">
              <span className="slot-pic"><img src={categoryOf(event).picture} alt="" loading="lazy" /></span>
              <span className="slot-main">
                <span className="label">{current.long}, {session.venue}</span>
                <span className="slot-title"><Word text={event.name} still /></span>
                <span>{event.line}</span>
              </span>
              <span className="slot-time">
                <strong>{session.from}</strong>
                <span>to {session.to}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
