"use client";

import { useEffect, useRef, useState } from "react";
import { prefersStill, visit } from "@/lib/hooks";
import { createCurtain, LENGTH, MARK_AT } from "./opening-scene";

/** The longest the curtain stays shut while the 3D sky behind it gets ready, in milliseconds. */
const PATIENCE = 1800;
/** The longest we wait for the curtain itself. After that the visitor goes straight to Home. */
const GIVE_UP = 3000;

/**
 * The wedding opens: a marigold curtain parts, the mandap stands behind it, and we walk through to Home.
 * It plays by itself once per visit. A click, a scroll or a key hurries it along, or skips it if it is not ready yet.
 */
export function Opening() {
  const [done, setDone] = useState(visit.opened);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const hurry = useRef(false);

  useEffect(() => {
    const element = root.current, screen = canvas.current;
    if (done || !element || !screen) return;
    const finish = () => { visit.opened = true; setDone(true); };
    // Coming back to the middle of the page, or asking for less motion, goes straight to the page.
    // So does a script that arrives after the styles have started to take the cover away.
    if (prefersStill() || scrollY > 40 || getComputedStyle(element).opacity !== "1") return finish();

    let frame = 0, last = 0, time = 0, waited = 0, sway = 0, ready = false, dead = false;
    const stop = new AbortController();
    const options = { signal: stop.signal };
    const late = setTimeout(finish, GIVE_UP);

    createCurtain(screen).then((curtain) => {
      if (dead) return;
      clearTimeout(late);
      ready = true;
      const size = () => { curtain.resize(); curtain.draw(time, sway); };
      const tick = (now: number) => {
        const step = last ? Math.min(50, now - last) : 16;
        last = now;
        waited += step;
        sway += step / 1000;
        // The curtain stays shut until the sky is drawn, so the heavy work never lands on a moving frame.
        if (time > 0 || hurry.current || waited > PATIENCE || (waited > 500 && document.querySelector(".hero-live"))) {
          time += (step / 1000) * (hurry.current ? 4 : 1);
        }
        if (time >= MARK_AT) element.classList.add("opened");
        if (time >= LENGTH) return finish();
        curtain.draw(time, sway);
        frame = requestAnimationFrame(tick);
      };
      size();
      element.classList.add("hung");
      addEventListener("resize", size, options);
      frame = requestAnimationFrame(tick);
    }).catch(finish);

    const rush = () => { if (ready) hurry.current = true; else finish(); };
    const hold = (event: Event) => { event.preventDefault(); rush(); };
    element.addEventListener("wheel", hold, { ...options, passive: false });
    element.addEventListener("touchmove", hold, { ...options, passive: false });
    element.addEventListener("click", rush, options);
    // The styles take the cover away by themselves in the end, for example after a visit to another tab. Leave with it.
    element.addEventListener("animationstart", (event) => { if (event.target === element) finish(); }, options);
    addEventListener("keydown", (event) => {
      // Once Home's title is arriving, the page is the visitor's again.
      if (element.classList.contains("opened")) return;
      // Everything else is still behind the curtain, so Skip is the only stop.
      if (event.key === "Tab") { event.preventDefault(); skip.current?.focus(); }
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "End", "Home"].includes(event.key)) event.preventDefault();
      if (event.key !== "Tab" && event.key !== "Shift") rush();
    }, options);
    return () => { dead = true; clearTimeout(late); cancelAnimationFrame(frame); stop.abort(); };
  }, [done]);

  if (done) return null;
  return (
    <div ref={root} className="opening" data-lenis-prevent>
      <canvas ref={canvas} aria-hidden />
      <button ref={skip} type="button" className="btn btn-small opening-skip">Skip</button>
    </div>
  );
}
