"use client";

import Link from "next/link";
import { useState } from "react";
import { schedule } from "@/content/functions";
import { Filters } from "../Filters";
import { Draft } from "../Page";
import { Word } from "../Word";

export function DaySchedule() {
  const [day, setDay] = useState(schedule[0].short);
  const current = schedule.find((item) => item.short === day) ?? schedule[0];
  return (
    <div className="wrap">
      <Filters label="Day" options={schedule.map((item) => item.short)} value={day} onChange={setDay} />
      <ol className="slots" key={day}>
        {current.slots.map((slot, i) => (
          <li key={slot.title} style={{ animationDelay: `${i * 50}ms` }}>
            <Link href={slot.href} className="slot">
              <span className="slot-pic"><img src={slot.picture} alt="" /></span>
              <span className="slot-main">
                <span className="label">{current.day}</span>
                <span className="slot-title"><Word text={slot.title} still /></span>
                <span>{slot.line}</span>
              </span>
              <span className="slot-time">
                {slot.time ? <strong>{slot.time}</strong> : <span>Time to be announced</span>}
                {!slot.confirmed && <small>Sample entry</small>}
              </span>
            </Link>
          </li>
        ))}
      </ol>
      <Draft>Only the Art Market has a confirmed time. Days and events for the rest are samples.</Draft>
    </div>
  );
}
