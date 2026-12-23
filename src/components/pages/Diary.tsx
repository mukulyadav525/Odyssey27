"use client";

import Link from "next/link";
import { useState } from "react";
import { diary } from "@/content/getting-here";
import { Word } from "../Word";

const FIRST = 10, LAST = 22;
const hour = (value: number) => `${((value + 11) % 12) + 1} ${value < 12 ? "am" : "pm"}`;
const label = (name: string) => name[0].toUpperCase() + name.slice(1);

/** Two days side by side, with the clash the visitor has to sort out. */
export function Diary() {
  const [dropped, setDropped] = useState("");
  const [choosing, setChoosing] = useState(false);
  const [kept, setKept] = useState(false);
  const items = diary.filter((item) => item.id !== dropped);
  const clash = !dropped && !kept;
  return (
    <div className="wrap diary-grid">
      <div className="card cream diary">
        <div className="diary-days"><span /><strong>Friday 29</strong><strong>Saturday 30</strong></div>
        <div className="diary-body">
          {Array.from({ length: (LAST - FIRST) / 2 }, (_, i) => (
            <div key={i} className="diary-hour" style={{ top: `${(i * 2 * 100) / (LAST - FIRST)}%` }}><span>{hour(FIRST + i * 2)}</span></div>
          ))}
          {items.map((item) => {
            const lane = dropped ? "full" : item.lane;
            return (
              <article
                key={item.id}
                className={`diary-item ${item.tone} day-${item.day} lane-${lane}`}
                style={{ top: `${((item.from - FIRST) / (LAST - FIRST)) * 100}%`, height: `${((item.to - item.from) / (LAST - FIRST)) * 100}%` }}
              >
                <h3><Word text={item.id} still /></h3><p>{item.note}</p>
              </article>
            );
          })}
        </div>
      </div>
      <div className="stack diary-side">
        <section className="card gold stack" aria-live="polite">
          {clash ? (
            <>
              <h2 className="mid">Two things at once</h2>
              <p>Rangoli and debate overlap on Saturday for an hour and a half.</p>
              {choosing ? (
                <div className="btns">
                  <button type="button" className="btn btn-maroon btn-small" onClick={() => setDropped("rangoli")}>Drop rangoli</button>
                  <button type="button" className="btn btn-maroon btn-small" onClick={() => setDropped("debate")}>Drop debate</button>
                </div>
              ) : (
                <div className="btns">
                  <button type="button" className="btn btn-maroon btn-small" onClick={() => setChoosing(true)}>Drop one</button>
                  <button type="button" className="btn btn-line btn-small" onClick={() => setKept(true)}>Keep both</button>
                </div>
              )}
            </>
          ) : (
            <>
              <h2 className="mid">{dropped ? `${label(dropped)} dropped` : "Keeping both"}</h2>
              <p>{dropped ? "Saturday is clear." : "Leave rangoli early, or walk into the debate late."}</p>
              <button type="button" className="btn btn-line btn-small" onClick={() => { setDropped(""); setKept(false); setChoosing(false); }}>Undo</button>
            </>
          )}
        </section>
        <section className="card night">
          <h2 className="mid">Your spots</h2>
          <ul className="spots">{items.filter((item) => item.spot).map((item) => <li key={item.id}>{label(item.id)}<span className={item.spot === "Confirmed" ? "" : "waiting"}>{item.spot}</span></li>)}</ul>
          <Link className="btn btn-cream btn-small" href="/competitions">Add an event</Link>
        </section>
        <Link className="btn btn-line" href="/my-passes">Show my pass at the gate</Link>
      </div>
    </div>
  );
}
