"use client";

import { useEffect, useRef, useState } from "react";

/** True once the element has scrolled into view. It never turns back to false. */
export function useSeen<T extends Element>(margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [margin]);
  return [ref, seen] as const;
}

export function prefersStill() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Calls back with 0 to 1 as a tall section scrolls through the window. Does nothing for reduced motion. */
export function useScrollProgress<T extends HTMLElement>(onProgress: (progress: number, element: T) => void) {
  const ref = useRef<T>(null);
  const callback = useRef(onProgress);
  callback.current = onProgress;
  useEffect(() => {
    const element = ref.current;
    if (!element || prefersStill()) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = element.getBoundingClientRect();
      const travel = Math.max(1, box.height - innerHeight);
      callback.current(Math.min(1, Math.max(0, -box.top / travel)), element);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
    };
  }, []);
  return ref;
}

/** What has happened since the browser loaded the site. The opening plays only for a visit that starts on Home. */
export const visit = { opened: false };
