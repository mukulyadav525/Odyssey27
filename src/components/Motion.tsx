"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Half of the design's arch, from the tip down: how far out and how far down, as parts of its height. */
const ARCH: [number, number][] = [
  [0, 0], [0.03, 0.04], [0.078, 0.082], [0.13, 0.082], [0.165, 0.098], [0.184, 0.13], [0.184, 0.16], [0.225, 0.172], [0.252, 0.2], [0.259, 0.24],
  [0.25, 0.29], [0.24, 0.35], [0.25, 0.38], [0.27, 0.4], [0.276, 0.415], [0.314, 0.419], [0.314, 1],
];

/** The arch as a clip, `size` window heights tall, centred on the window. */
function clip(size: number) {
  const w = innerWidth, h = innerHeight, tall = size * h;
  const point = (out: number, down: number) => `${(w / 2 + out * tall).toFixed(1)}px ${(h * 0.52 + (down - 0.55) * tall).toFixed(1)}px`;
  return `polygon(${[...ARCH.map(([out, down]) => point(out, down)), ...[...ARCH].reverse().map(([out, down]) => point(-out, down))].join(",")})`;
}

/**
 * Movement that belongs to the whole site: the arch that opens between pages, the menu that follows the scroll,
 * and cards that lean towards the pointer.
 */
export function Motion() {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);

  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  // Links inside the site: the next page appears through a growing arch.
  useEffect(() => {
    const go = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !document.startViewTransition || still()) return;
      const link = (event.target as Element).closest?.("a");
      const href = link?.getAttribute("href");
      if (!link || !href?.startsWith("/") || link.target || href.split("#")[0] === location.pathname) return;
      event.preventDefault();
      const change = document.startViewTransition(() => new Promise<void>((done) => {
        const late = setTimeout(done, 1500);
        arrived.current = () => { clearTimeout(late); done(); };
        router.push(href);
      }));
      change.ready.then(() => {
        const far = Math.max(3.2, (innerWidth / innerHeight) * 2.4);
        document.documentElement.animate({ clipPath: [clip(0.02), clip(far)] }, { duration: 780, easing: "cubic-bezier(.6, 0, .25, 1)", pseudoElement: "::view-transition-new(root)", fill: "both" });
      }).catch(() => {});
    };
    addEventListener("click", go, true);
    return () => removeEventListener("click", go, true);
  }, [router]);

  // The menu slips away on the way down and comes back on the way up.
  useEffect(() => {
    const root = document.documentElement;
    let last = scrollY;
    const set = () => {
      const top = (document.querySelector<HTMLElement>(".page")?.getBoundingClientRect().top ?? 0) + 1 > -8;
      const moved = scrollY - last;
      if (top) root.dataset.menu = "top";
      else if (moved > 6) root.dataset.menu = "away";
      else if (moved < -6) root.dataset.menu = "bar";
      else if (root.dataset.menu === "top" || !root.dataset.menu) root.dataset.menu = "away";
      if (Math.abs(moved) > 6 || top) last = scrollY;
    };
    set();
    addEventListener("scroll", set, { passive: true });
    return () => removeEventListener("scroll", set);
  }, [pathname]);

  // Cards marked "tilt" lean a few degrees towards the pointer.
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || still()) return;
    let card: HTMLElement | null = null;
    const move = (event: PointerEvent) => {
      const next = (event.target as Element).closest?.<HTMLElement>(".tilt") ?? null;
      if (card && card !== next) { card.style.removeProperty("--lean-x"); card.style.removeProperty("--lean-y"); }
      card = next;
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--lean-y", `${(((event.clientX - box.left) / box.width - 0.5) * 9).toFixed(2)}deg`);
      card.style.setProperty("--lean-x", `${((0.5 - (event.clientY - box.top) / box.height) * 7).toFixed(2)}deg`);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  return null;
}

const COLOURS = ["#f0a93b", "#f6c667", "#d12855", "#e8743b"];

/** A handful of petals thrown up from a point, for the moments that deserve it. */
export function shower(x: number, y: number) {
  if (still()) return;
  const layer = document.createElement("div");
  layer.className = "shower";
  layer.setAttribute("aria-hidden", "true");
  (document.querySelector("dialog[open]") ?? document.body).append(layer);
  const flights = Array.from({ length: 26 }, (_, i) => {
    const petal = document.createElement("i");
    petal.style.background = COLOURS[i % 4];
    layer.append(petal);
    const side = (Math.random() - 0.5) * 460, up = 120 + Math.random() * 240, turn = Math.random() * 720 - 360;
    return petal.animate([
      { transform: `translate(${x}px, ${y}px) rotate(0) scale(.6)`, opacity: 1, easing: "cubic-bezier(.15, .7, .4, 1)" },
      { transform: `translate(${x + side * 0.7}px, ${y - up}px) rotate(${turn / 2}deg)`, opacity: 1, offset: 0.35, easing: "cubic-bezier(.45, 0, .8, .6)" },
      { transform: `translate(${x + side}px, ${y + 260}px) rotate(${turn}deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 700, fill: "both" }).finished;
  });
  Promise.allSettled(flights).then(() => layer.remove());
}

/** Throws petals from the middle of whatever was just pressed. */
export function showerFrom(element: Element | null | undefined) {
  const box = element?.getBoundingClientRect();
  if (box) shower(box.left + box.width / 2, box.top);
}
