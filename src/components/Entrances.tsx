"use client";

import { useEffect } from "react";

// The pieces of a page that come in when they are first seen. The same list stands in motion.css, which hides them until then.
const PIECES = ".card, .ticket, .slots li, .comp, .facts div, .event-list a, .more-doors a, .people figure, .pins li, .book, .podium li, .ranks li, .feed li, .steps li, .ruled li, .grew li, .ticks li, .tag, .film, .gallery .stamp, .past-row p, .strips, .table li, .route-how li, .accordion > div, .mypass > div, .envelopes > *, .amounts button, .swatches > *, .live-now, .hunt-map, .campus-view, .reach div, .about-numbers div, .they li, .lanyard, .helplines a, .luggage article, .umbrella";
const WATCHED = `main:not(.calm) :is(${PIECES}):not([data-seen], .reveal *, dialog *)`;
const NUMBERS = ".h-numbers dd, .reach dd, .about-numbers dd, .past-row p strong";

/** Runs a number like "40,000+" up from nothing, keeping whatever stands around it. A range such as "17 to 30" stays still. */
function count(element: HTMLElement) {
  const whole = element.textContent ?? "";
  const found = whole.match(/^(\D*)([\d,]+)(\D*)$/);
  if (!found || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const [, before, digits, after] = found;
  const end = Number(digits.replaceAll(",", "")), start = performance.now();
  const write = (value: number) => { element.textContent = `${before}${digits.includes(",") ? value.toLocaleString("en-US") : value}${after}`; };
  requestAnimationFrame(function step(now) {
    const t = Math.min(1, Math.max(0, (now - start) / 1300));
    if (t < 1) { write(Math.round(end * (1 - (1 - t) ** 4))); requestAnimationFrame(step); } else element.textContent = whole;
  });
}

/**
 * Each piece of a page comes in once, the first time it is seen, and pieces that come into view together follow one another.
 * New pieces, such as a filtered list, are picked up as they are added.
 */
export function Entrances() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        for (const entry of entries) {
          const element = entry.target as HTMLElement;
          // Things already scrolled past are simply there, ready for the way back up.
          if (!entry.isIntersecting) continue;
          const passed = entry.boundingClientRect.bottom < 0;
          observer.unobserve(element);
          if (element.matches(NUMBERS)) { if (!passed) count(element); continue; }
          element.style.setProperty("--wait", `${passed ? 0 : Math.min(order++, 9) * 55}ms`);
          element.setAttribute("data-seen", "");
        }
      },
      { rootMargin: "100000px 0px -7% 0px" },
    );
    const counted = new WeakSet<Element>();
    const watch = () => {
      document.querySelectorAll(WATCHED).forEach((element) => observer.observe(element));
      document.querySelectorAll(NUMBERS).forEach((element) => { if (!counted.has(element)) { counted.add(element); observer.observe(element); } });
    };
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      added.disconnect();
    };
  }, []);

  return null;
}
