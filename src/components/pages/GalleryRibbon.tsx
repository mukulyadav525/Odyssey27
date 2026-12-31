"use client";

import { useEffect, useRef } from "react";
import type { gallery } from "@/content/fest";
import styles from "./GalleryRibbon.module.css";

type Photo = (typeof gallery)[number];

export function GalleryRibbon({ photos, viewerOpen, onPick }: {
  photos: Photo[];
  viewerOpen: boolean;
  onPick: (photo: Photo) => void;
}) {
  const ribbon = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = ribbon.current;
    if (!rail || viewerOpen) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let direction = 1;
    let lastInput = 0;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .4 });
    observer.observe(rail);

    const wait = () => { lastInput = Date.now(); };
    rail.addEventListener("pointerdown", wait);
    rail.addEventListener("wheel", wait, { passive: true });
    const timer = window.setInterval(() => {
      if (!visible || motion.matches || rail.matches(":hover, :focus-within") || Date.now() - lastInput < 6500) return;
      const max = rail.scrollWidth - rail.clientWidth;
      if (max < 1) return;
      if (rail.scrollLeft >= max - 2) direction = -1;
      if (rail.scrollLeft <= 2) direction = 1;
      const card = rail.firstElementChild;
      if (card) rail.scrollBy({ left: direction * card.clientWidth, behavior: "smooth" });
    }, 3200);

    return () => {
      observer.disconnect();
      clearInterval(timer);
      rail.removeEventListener("pointerdown", wait);
      rail.removeEventListener("wheel", wait);
    };
  }, [viewerOpen]);

  function move(direction: number) {
    const rail = ribbon.current;
    rail?.scrollBy({
      left: direction * rail.clientWidth * .68,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section className={styles.section} aria-label="Photos from past editions">
      <div ref={ribbon} className={styles.ribbon}>
        {photos.map((photo, index) => (
          <button key={photo.src} className={styles.photo} type="button" onClick={() => onPick(photo)}
            aria-label={`Open: ${photo.alt}`}>
            <img src={photo.src} alt="" loading={index > 6 ? "lazy" : "eager"} decoding="async" />
          </button>
        ))}
      </div>
      <div className={styles.controls}>
        <button className="btn btn-cream btn-small" type="button" onClick={() => move(-1)}>← Previous photos</button>
        <button className="btn btn-gold btn-small" type="button" onClick={() => move(1)}>Next photos →</button>
      </div>
    </section>
  );
}
