"use client";

import { useEffect } from "react";

// These match the rules at the top of motion.css, which hide the same things until they are seen.
const WATCHED = ["[data-rise]", "[data-write]", ".page:not(.home, .calm) .content > .at", ".page:not(.home, .calm) .content > :not(.at) > .at", ".page:not(.home, .calm) .content > :not(.at) > :not(.at) > .at"]
  .map((name) => `${name}:not([data-seen])`).join();

/** Runs a number like "40,000+" up from nothing, keeping whatever stands around it. */
function count(element: HTMLElement) {
  const whole = element.textContent ?? "";
  const found = whole.match(/^(\D*)([\d,]+)(.*)$/s);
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
 * Everything on a page comes in once, the first time it is seen, and things that come into view together follow one another.
 * It sits inside each page, so it only starts once that page is ready.
 */
export function Entrances() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Things already scrolled past are simply there, ready for the way back up.
        const passed = entries.filter((entry) => !entry.isIntersecting && entry.boundingClientRect.bottom < 0);
        for (const entry of passed) { entry.target.setAttribute("data-seen", ""); observer.unobserve(entry.target); }
        entries.filter((entry) => entry.isIntersecting).forEach((entry, i) => {
          const element = entry.target as HTMLElement;
          element.style.setProperty("--wait", `${Math.min(i, 9) * 55}ms`);
          element.setAttribute("data-seen", "");
          observer.unobserve(element);
          for (const number of [element, ...element.querySelectorAll<HTMLElement>(".count")]) if (number.classList.contains("count")) count(number);
        });
      },
      { rootMargin: "0px 0px -7% 0px" },
    );
    const watch = () => document.querySelectorAll(WATCHED).forEach((element) => observer.observe(element));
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
