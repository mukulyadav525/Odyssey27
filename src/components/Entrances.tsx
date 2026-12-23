"use client";

import { useEffect } from "react";

/**
 * Everything marked data-rise fades up once, the first time it is seen. Titles marked data-write draw in the same way.
 * It sits inside each page, so it only starts once that page is ready.
 */
export function Entrances() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("seen");
        observer.unobserve(entry.target);
      }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    const watch = () => document.querySelectorAll("[data-rise]:not(.seen), [data-write]:not(.seen)").forEach((element) => observer.observe(element));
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
