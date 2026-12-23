"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { Title } from "../design";
import { Hero } from "../Hero";
import type { GateScene } from "./gate-scene";

// Once somebody has walked in, coming back to Home from another page goes straight to it. A fresh visit starts outside again.
let entered = false;

/** The last part of the scroll is spent standing inside, so the page never moves before the walk is over. */
const WALK = 0.9;

/** The fort outside Home. Scrolling opens its doors and walks through the gate, and Home is what stands behind it. */
export function Gate() {
  const [skip] = useState(entered);
  const [gone, setGone] = useState(false);
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const element = track.current, screen = canvas.current;
    if (skip || !element || !screen) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setGone(true); return; }
    let scene: GateScene | undefined;
    let frame = 0, last = 0, walk = -1, dead = false;
    let density = Math.min(devicePixelRatio, 2), slow = 0, counted = 0;
    const pointer = { x: 0, y: 0, toX: 0, toY: 0 };

    const length = () => element.offsetHeight - screen.offsetHeight;
    const wanted = () => Math.min(1, Math.max(0, scrollY / (length() * WALK)));
    const size = () => scene?.resize(screen.clientWidth, screen.clientHeight, density);

    const tick = (now: number) => {
      frame = 0;
      if (dead || !scene) return;
      const gap = last ? Math.min(100, now - last) : 16;
      last = now;
      const target = wanted();
      // Follow the scroll softly, whatever the frame rate, so that a notched mouse wheel still walks smoothly.
      walk = walk < 0 ? target : walk + (target - walk) * (1 - Math.exp(-gap / 110));
      if (Math.abs(target - walk) < 0.0004) walk = target;
      const ease = 1 - Math.exp(-gap / 180);
      pointer.x += (pointer.toX - pointer.x) * ease;
      pointer.y += (pointer.toY - pointer.y) * ease;

      const inside = scrollY >= length() - 1;
      element.classList.toggle("is-inside", inside);
      root.classList.toggle("at-gate", !inside);
      if (inside) { last = 0; entered = true; return; }

      const fills = scene.draw(walk, now / 1000, pointer.x, pointer.y);
      const near = Math.min(1, Math.max(0, (walk - 0.3) / 0.62));
      element.style.setProperty("--walk", walk.toFixed(4));
      element.style.setProperty("--near", near.toFixed(4));
      element.style.setProperty("--grow", Math.min(1, Math.max(0.74, fills * Math.max(1.25, (0.75 * innerHeight) / innerWidth))).toFixed(4));
      element.classList.toggle("is-near", walk > 0.9);

      // If the computer cannot keep up, draw fewer pixels rather than fewer frames.
      if (gap > 24) slow++;
      if (++counted === 50) {
        if (slow > 25 && density > 0.8) { density = Math.max(0.8, density * 0.75); size(); }
        slow = counted = 0;
      }
      frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame && scene && !document.hidden) frame = requestAnimationFrame(tick); };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.toX = (event.clientX / innerWidth) * 2 - 1;
      pointer.toY = (event.clientY / innerHeight) * 2 - 1;
    };
    const resized = () => { size(); wake(); };

    root.classList.toggle("at-gate", scrollY < length() - 1);
    import("./gate-scene").then(({ createGateScene }) => {
      if (dead) return;
      scene = createGateScene(screen, () => element.classList.add("is-lit"));
      size();
      wake();
    }).catch(() => { root.classList.remove("at-gate"); setGone(true); });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", resized);
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      root.classList.remove("at-gate");
      removeEventListener("scroll", wake);
      removeEventListener("resize", resized);
      removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", wake);
      scene?.dispose();
    };
  }, [skip]);

  if (skip || gone) return null;
  const enter = () => {
    const element = track.current;
    if (!element) return;
    // Walk in at a steady pace instead of jumping.
    const from = scrollY, to = element.offsetHeight - (canvas.current?.offsetHeight ?? innerHeight), start = performance.now();
    const time = 3200 * (1 - from / to) + 300;
    const stop = new AbortController();
    for (const kind of ["wheel", "touchstart", "keydown"]) addEventListener(kind, () => stop.abort(), { once: true, passive: true, signal: stop.signal });
    requestAnimationFrame(function step(now) {
      if (stop.signal.aborted) return;
      const t = Math.min(1, Math.max(0, (now - start) / time));
      scrollTo({ top: from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2), behavior: "instant" });
      if (t < 1) requestAnimationFrame(step);
      else stop.abort();
    });
  };

  return (
    <section ref={track} className="gate" aria-label="The fort gate">
      <div className="gate-frame">
        <div className="gate-home" aria-hidden inert><Hero still /></div>
        <div className="gate-haze" aria-hidden />
        <canvas ref={canvas} className="gate-canvas" aria-hidden />
        <div className="gate-words">
          <Title as="span" text="come on in" size={84} />
          <p>{site.dates}</p>
          <button type="button" onClick={enter}>
            Scroll to enter
            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l7 7 7-7M5 12l7 7 7-7" /></svg>
          </button>
        </div>
      </div>
    </section>
  );
}
