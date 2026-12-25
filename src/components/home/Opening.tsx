"use client";

import { useEffect, useRef, useState } from "react";
import { prefersStill, visit } from "@/lib/hooks";
import { Wordmark } from "../Wordmark";

/** The shortest and longest the clouds stay shut while the 3D sky behind them gets ready, in milliseconds. */
const LEAST = 900, PATIENCE = 1800;
/** The longest we wait for the clouds themselves. After that the visitor goes straight to Home. */
const GIVE_UP = 3000;
/** How long the clouds take to part. The slowest one in home.css takes this long. */
const PART = 1500;

/** Three banks on each side and two loose clouds. The numbers are the pictures in public/img. */
const BANKS = [1, 2, 3];

/**
 * Sunset clouds cover the page with the wordmark on them, then part to both sides and show Home.
 * It plays by itself once per visit. A click, a scroll or a key hurries it along, or skips it if it is not ready yet.
 */
export function Opening() {
  const [done, setDone] = useState(visit.opened);
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = root.current;
    if (done || !element) return;
    const finish = () => { visit.opened = true; setDone(true); };
    // Coming back to the middle of the page, or asking for less motion, goes straight to the page.
    // So does a script that arrives after the styles have started to take the cover away.
    if (prefersStill() || scrollY > 40 || getComputedStyle(element).opacity !== "1") return finish();

    let ready = false, dead = false;
    const stop = new AbortController();
    const options = { signal: stop.signal };
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (run: () => void, wait: number) => { timers.push(setTimeout(run, wait)); };
    const late = setTimeout(finish, GIVE_UP);

    const part = (quick: boolean) => {
      if (element.classList.contains("parting")) return;
      element.classList.add("parting");
      element.classList.toggle("quick", quick);
      const length = quick ? PART / 2 : PART;
      // The title and the menu come in while the clouds are still leaving.
      later(() => element.classList.add("opened"), length * 0.45);
      later(finish, length + 60);
    };

    Promise.all([...element.querySelectorAll("img")].map((image) => image.decode())).then(() => {
      if (dead) return;
      clearTimeout(late);
      ready = true;
      element.classList.add("hung");
      const hung = performance.now();
      // The clouds stay shut until the sky is drawn, so the heavy work never lands on a moving frame.
      const wait = () => {
        const passed = performance.now() - hung;
        if (passed > PATIENCE || (passed > LEAST && document.querySelector(".hero-live"))) part(false);
        else later(wait, 60);
      };
      wait();
    }).catch(() => { if (!dead) finish(); });

    const rush = () => { if (ready) part(true); else finish(); };
    const hold = (event: Event) => { event.preventDefault(); rush(); };
    element.addEventListener("wheel", hold, { ...options, passive: false });
    element.addEventListener("touchmove", hold, { ...options, passive: false });
    element.addEventListener("click", rush, options);
    // The styles take the cover away by themselves in the end, for example after a visit to another tab. Leave with it.
    element.addEventListener("animationstart", (event) => { if (event.target === element) finish(); }, options);
    addEventListener("keydown", (event) => {
      // Once Home's title is arriving, the page is the visitor's again.
      if (element.classList.contains("opened")) return;
      // Everything else is still behind the clouds, so Skip is the only stop.
      if (event.key === "Tab") { event.preventDefault(); skip.current?.focus(); }
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "End", "Home"].includes(event.key)) event.preventDefault();
      if (event.key !== "Tab" && event.key !== "Shift") rush();
    }, options);
    return () => { dead = true; clearTimeout(late); timers.forEach(clearTimeout); stop.abort(); };
  }, [done]);

  if (done) return null;
  return (
    <div ref={root} className="opening" data-lenis-prevent>
      <div className="clouds" aria-hidden>
        {BANKS.map((bank) => <img key={bank} className={`cloud cloud-${bank}`} src={`/img/landing/cloud-${bank}.svg`} alt="" />)}
        {BANKS.map((bank) => <img key={bank} className={`cloud cloud-r cloud-${bank}`} src={`/img/landing/cloud-${bank}.svg`} alt="" />)}
        <img className="cloud-loose" src="/img/landing/cloud-4.svg" alt="" />
        <img className="cloud-loose cloud-loose-r" src="/img/landing/cloud-4.svg" alt="" />
        <Wordmark className="opening-mark" />
      </div>
      <button ref={skip} type="button" className="btn btn-small opening-skip">Skip</button>
    </div>
  );
}
