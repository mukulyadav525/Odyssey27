"use client";

import { useEffect } from "react";

// The pieces of a page that come in when they are first seen. The same list stands in motion.css, which hides them until then.
const PIECES = ".card, .ticket, .slots li, .facts div, .event-list a, .more-doors a, .people figure, .podium li, .ranks li, .feed li, .steps li, .grew li, .ticks li, .tag, .film, .gallery .stamp, .past-row p, .table li, .route-how li, .accordion > div, .mypass > div, .envelopes > *, .amounts button, .swatches > *, .live-now, .campus-view, .reach div, .about-numbers div, .they li, .lanyard, .helplines a, .luggage article, .umbrella";
const WATCHED = `main:not(.calm) :is(${PIECES}):not([data-seen], .reveal *, .calm *, dialog *)`;
const NUMBERS = ".h-numbers dd, .reach dd, .about-numbers dd, .past-row p strong";

/** Rolls the digits of a number like "40,000+" into place, one wheel after another. A range such as "17 to 30" stays still. */
function count(element: HTMLElement) {
  const whole = element.textContent ?? "";
  const found = whole.match(/^(\D*)([\d,]+)(\D*)$/);
  if (!found || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const [, before, digits, after] = found;
  const easing = "cubic-bezier(.16, 1, .3, 1)";
  const animations: Animation[] = [];
  let wheelCount = 0;
  const wheels = Array.from(digits, (character) => {
    if (character === ",") return character;
    const stopIndex = 10 * (1 + Math.min(wheelCount, 2)) + Number(character);
    const wheel = document.createElement("span");
    const strip = document.createElement("span");
    wheel.className = "wheel";
    strip.textContent = Array.from({ length: stopIndex + 1 }, (_, index) => index % 10).join("\n");
    wheel.append(strip);
    animations.push(strip.animate({ translate: ["0 0", `0 ${(-100 * stopIndex) / (stopIndex + 1)}%`] },
      { duration: 1300 + wheelCount++ * 220, easing, fill: "forwards" }));
    return wheel;
  });
  const suffix = document.createElement("span");
  suffix.className = "wheel-suffix";
  suffix.textContent = after;
  element.classList.add("odometer");
  element.replaceChildren(before, ...wheels, suffix);
  animations.push(suffix.animate({ scale: [0, 1.35, 1], opacity: [0, 1, 1] },
    { duration: 500, delay: 1000 + wheelCount * 220, easing, fill: "both" }));
  Promise.all(animations.map((animation) => animation.finished))
    .then(() => { element.textContent = whole; })
    .catch(() => { element.textContent = whole; });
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
