"use client";

import Link from "next/link";
import { useEffect, useRef, type FocusEvent } from "react";
import { events } from "@/content/events";
import { categories, type EventCategory } from "@/content/functions";
import { prefersStill } from "@/lib/hooks";
import { Heading } from "../Heading";
import { Word } from "../Word";

/**
 * The events, as the box of cards that comes with a wedding invitation: one for every function.
 * Each card sticks near the top of the window and the next one is laid over it, so the pile grows as you scroll.
 * The sticking is plain CSS. The script only lets the cards underneath sink back a little.
 */
export function FunctionCards() {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const element = list.current;
    if (!element || prefersStill()) return;
    const cards = [...element.children] as HTMLElement[];
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      if (box.top > innerHeight || box.bottom < 0) return;
      // How far each card has come, from 0 as it enters the window to 1 once it lies on the pile.
      const come = cards.map((card) => {
        const top = card.getBoundingClientRect().top, rest = parseFloat(getComputedStyle(card).top) || 0;
        return Math.min(1, Math.max(0, 1 - (top - rest) / (innerHeight - rest)));
      });
      let above = 0;
      for (let i = cards.length - 1; i >= 0; i--) {
        cards[i].style.setProperty("--deep", above.toFixed(3));
        cards[i].style.setProperty("--come", come[i].toFixed(3));
        above += come[i] ** 3;
      }
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
  }, []);

  /** A card reached with the keyboard may be under the pile, so the page goes to where it lies on top. */
  const surface = (event: FocusEvent<HTMLUListElement>) => {
    const card = event.target.closest("li"), element = list.current;
    if (!card || !element || !event.target.matches(":focus-visible") || getComputedStyle(card).position !== "sticky") return;
    const cards = [...element.children] as HTMLElement[], i = cards.indexOf(card);
    const step = card.offsetHeight + parseFloat(getComputedStyle(element).rowGap || "0");
    scrollTo({ top: element.getBoundingClientRect().top + scrollY + i * step - parseFloat(getComputedStyle(card).top), behavior: "instant" });
  };

  return (
    <section className="fcards">
      <div className="fcards-flags" aria-hidden />
      <div className="wrap fcards-head">
        <Heading text="events" />
        <p>One card for every function. Pick the ones you came for.</p>
        <Link className="btn btn-maroon" href="/events">See all events</Link>
      </div>
      <ul ref={list} className="wrap fcards-pile" onFocus={surface}>
        {categories.map((category, i) => <Card key={category.slug} category={category} place={i} />)}
      </ul>
    </section>
  );
}

function Card({ category, place }: { category: EventCategory; place: number }) {
  // A few names from the team's plan, with a quiz that runs four times named once. No counts: staff can change the live schedule.
  const all = events.filter((event) => event.kind === category.kind);
  const names = [...new Set(all.map((event) => event.name.replace(/ \d$/, "")))];
  return (
    <li style={{ "--i": place } as React.CSSProperties}>
      <article className={`fcard tone-${category.tone} ${place % 2 ? "fcard-turned" : ""}`}>
        <div className="fcard-gate" aria-hidden>
          <div className="fcard-view"><img src={category.picture} alt="" loading="lazy" /></div>
          <span className="fcard-edge" />
        </div>
        <div className="fcard-text">
          <h3 className={category.word.length > 8 ? "fcard-long" : undefined}><Word text={category.word} still /></h3>
          <p className="fcard-line">{category.line}</p>
          <p className="fcard-names">{names.slice(0, 4).join(", ")}{names.length > 4 && " and more"}</p>
          <Link className="btn btn-cream" href={`/events/${category.slug}`}>See {category.word} events</Link>
        </div>
      </article>
    </li>
  );
}
