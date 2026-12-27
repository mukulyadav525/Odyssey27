"use client";

import Link from "next/link";
import { events } from "@/content/events";
import { categories, type EventCategory } from "@/content/functions";
import { useSeen } from "@/lib/hooks";
import { Heading } from "../Heading";
import { Word } from "../Word";
import "./haveli.css";

/** Not in use: FunctionCards took its place on Home on 27 Dec 2026. Kept until the team is sure. The wedding house. Every event category is a window with painted shutters, and each window is a way in. */
export function Haveli() {
  return (
    <section className="haveli">
      <div className="wrap haveli-head">
        <Heading text="events" />
        <p>Seven windows. {events.length} reasons to skip class.</p>
        <Link className="btn btn-maroon" href="/events">See all events</Link>
      </div>
      <div className="haveli-roof" aria-hidden>
        <img src="/img/landing/haveli-dome.svg" alt="" />
        <img src="/img/landing/haveli-dome.svg" alt="" />
        <img src="/img/landing/haveli-dome.svg" alt="" />
      </div>
      <div className="haveli-wall">
        <ul className="haveli-row">{categories.slice(0, 4).map((category) => <Window key={category.slug} category={category} />)}</ul>
        <div className="haveli-ledge" aria-hidden />
        <ul className="haveli-row">{categories.slice(4).map((category) => <Window key={category.slug} category={category} />)}</ul>
      </div>
    </section>
  );
}

function Window({ category }: { category: EventCategory }) {
  const [ref, seen] = useSeen<HTMLLIElement>("0px 0px -25% 0px");
  return (
    <li ref={ref} className={seen ? "seen" : ""}>
      <Link className="win" href={`/events/${category.slug}`}>
        <div className="win-hole">
          <div className="win-view"><img src={category.picture} alt="" loading="lazy" /></div>
          <img className="win-shutter" src="/img/landing/haveli-shutter.svg" alt="" />
          <img className="win-shutter win-shutter-r" src="/img/landing/haveli-shutter.svg" alt="" />
          <img className="win-frame" src="/img/landing/haveli-window.svg" alt="" />
        </div>
        <div className="win-plate">
          <h3><Word text={category.word} still /></h3>
          <p>{category.line}</p>
        </div>
      </Link>
    </li>
  );
}
