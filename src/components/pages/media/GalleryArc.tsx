"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { gallery } from "@/content/fest";
import styles from "./GalleryArc.module.css";

type Photo = (typeof gallery)[number];

export function GalleryArc({ photos, viewerOpen, onPick }: {
  photos: Photo[];
  viewerOpen: boolean;
  onPick: (photo: Photo) => void;
}) {
  const rail = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const velocity = useRef(0);
  const shift = useRef(0);
  const stepSize = useRef(1);
  const motion = useRef({ draw: () => {}, wake: () => {} });
  const drag = useRef<{ id: number; startX: number; x: number; time: number; active: boolean } | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const element = rail.current;
    if (!element || !photos.length) return;
    const cards = Array.from(element.querySelectorAll<HTMLButtonElement>("button"));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let previous = 0;
    let idleUntil = 0;
    let width = 0;

    function draw() {
      offset.current = ((offset.current % cards.length) + cards.length) % cards.length;
      const radius = Math.max(width * 1.08, stepSize.current * 4.2);
      const angleStep = stepSize.current / radius;
      for (const [index, card] of cards.entries()) {
        const distance = ((index - offset.current + cards.length * 1.5) % cards.length) - cards.length / 2;
        const angle = distance * angleStep;
        if (Math.abs(angle) > 1.03) {
          card.hidden = true;
          continue;
        }
        const x = Math.sin(angle) * radius;
        const depth = (Math.cos(angle) - 1) * radius;
        const visible = Math.abs(x) < width / 2 + stepSize.current;
        card.hidden = !visible;
        if (!visible) continue;
        const rise = -Math.abs(depth) * .37;
        card.style.transform = `translate3d(${x}px,${rise}px,${depth}px) rotateY(${-angle}rad)`;
        card.style.setProperty("--shade", String(Math.min(.45, Math.abs(distance) * .16)));
        card.style.zIndex = String(Math.round(100 - Math.abs(distance) * 10));
        card.tabIndex = Math.abs(x) < width / 2 + stepSize.current * .3 ? 0 : -1;
      }
    }

    function tick(time: number) {
      frame = 0;
      const dt = previous ? Math.min(32, time - previous) : 16;
      previous = time;
      if (!visible || viewerOpen || preference.matches || drag.current?.active) return;
      const momentum = Math.abs(velocity.current) > .00015;
      const shiftAmount = Math.abs(shift.current) < .005 ? shift.current : shift.current * (1 - Math.pow(.82, dt / 16));
      shift.current -= shiftAmount;
      const automatic = !paused && time >= idleUntil && !element?.matches(":focus-within");
      const distance = shiftAmount || (momentum ? velocity.current * dt : automatic ? dt * .00029 : 0);
      if (distance) {
        offset.current += distance;
        draw();
      }
      velocity.current = momentum ? velocity.current * Math.pow(.94, dt / 16) : 0;
      if (!paused || momentum || shift.current) frame = requestAnimationFrame(tick);
    }

    function wake() {
      if (!frame && visible && !viewerOpen && !preference.matches) {
        previous = 0;
        frame = requestAnimationFrame(tick);
      }
    }

    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
      const card = cards.find((item) => !item.hidden) ?? cards[0];
      stepSize.current = card.offsetWidth + Math.max(14, width * .029);
      draw();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    const updatePreference = () => {
      setReduced(preference.matches);
      if (preference.matches) shift.current = 0;
      velocity.current = 0;
      wake();
    };
    motion.current = { draw, wake: () => { idleUntil = performance.now() + 2700; wake(); } };
    element.dataset.ready = "";
    resize.observe(element);
    observer.observe(element);
    updatePreference();
    preference.addEventListener("change", updatePreference);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      preference.removeEventListener("change", updatePreference);
      motion.current = { draw: () => {}, wake: () => {} };
    };
  }, [photos, paused, viewerOpen]);

  function move(direction: number) {
    setPaused(true);
    velocity.current = 0;
    if (reduced) {
      offset.current += direction;
      motion.current.draw();
    } else {
      shift.current += direction;
      motion.current.wake();
    }
  }

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    if (!pointer.active && Math.abs(event.clientX - pointer.startX) < 6) return;
    if (!pointer.active) {
      pointer.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }
    const now = performance.now();
    const delta = (pointer.x - event.clientX) / stepSize.current;
    offset.current += delta;
    velocity.current = Math.max(-.014, Math.min(.014, delta / Math.max(12, now - pointer.time)));
    pointer.x = event.clientX;
    pointer.time = now;
    motion.current.draw();
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    if (event.type === "pointercancel" || performance.now() - pointer.time > 95) velocity.current = 0;
    drag.current = null;
    delete event.currentTarget.dataset.dragging;
    motion.current.wake();
  }

  return (
    <section className={styles.section} aria-label="Odyssey photo carousel">
      <div className={styles.rail} ref={rail} tabIndex={0} aria-label="Photos. Use the arrow keys to move."
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
          if (event.key === " " && event.target === event.currentTarget && !reduced) {
            event.preventDefault();
            setPaused((current) => !current);
          }
        }}
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          velocity.current = 0;
          shift.current = 0;
          drag.current = { id: event.pointerId, startX: event.clientX, x: event.clientX, time: performance.now(), active: false };
        }}
        onPointerMove={trackPointer} onPointerUp={finishPointer} onPointerCancel={finishPointer}
        onPointerLeave={(event) => { if (!drag.current?.active) finishPointer(event); }}>
        {photos.map((photo, index) => (
          <button key={photo.src} className={styles.photo} type="button" onClick={() => onPick(photo)} aria-label={`Open: ${photo.alt}`}>
            <img src={photo.src} alt="" draggable={false} loading={index < 5 ? "eager" : "lazy"} decoding="async" />
          </button>
        ))}
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous photo" onClick={() => move(-1)}><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6" /></svg></button>
        {!reduced && <button type="button" aria-label={paused ? "Play carousel" : "Pause carousel"} onClick={() => setPaused((current) => !current)}>
          <svg viewBox="0 0 24 24"><path d={paused ? "m9 5 10 7-10 7Z" : "M9 5v14m6-14v14"} /></svg>
        </button>}
        <button type="button" aria-label="Next photo" onClick={() => move(1)}><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6" /></svg></button>
      </div>
    </section>
  );
}
