"use client";

import Link from "next/link";
import { useRef } from "react";
import { events } from "@/content/events";
import { categories, countOf } from "@/content/functions";
import { useScrollProgress } from "@/lib/hooks";
import { Heading } from "../Heading";
import { gateLine } from "../Page";
import { Word } from "../Word";

/** Seven windows in a row. On a laptop, scrolling down walks past them; on a phone they swipe. */
export function EventsWalk() {
  const track = useRef<HTMLDivElement>(null);
  const section = useScrollProgress<HTMLElement>((progress) => {
    const row = track.current;
    if (!row || innerWidth <= 860) return;
    const travel = Math.max(0, row.scrollWidth - innerWidth);
    row.style.transform = `translate3d(${-progress * travel}px, 0, 0)`;
    row.style.setProperty("--slide", `${(progress - 0.5) * -7}%`);
  });

  return (
    <section ref={section} className="walk">
      <div className="swirl walk-swirl" aria-hidden />
      <div className="walk-stage">
        <div ref={track} className="walk-track">
          <div className="walk-intro">
            <Heading text="events" />
            <p>Seven windows. {events.length} reasons to skip class.</p>
            <Link className="btn btn-cream" href="/events">See all events</Link>
          </div>
          {categories.map((category) => (
            <Link key={category.slug} href={`/events/${category.slug}`} className={`window gate-${category.gate} tone-${category.tone}`}>
              <div className="window-view"><img src={category.picture} alt="" loading="lazy" /></div>
              <img className="window-frame" src={gateLine(category.gate)} alt="" loading="lazy" />
              <div className="window-text">
                <h3><Word text={category.word} still /></h3>
                <p>{category.line}</p>
                <span className="tag">{countOf(category)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
