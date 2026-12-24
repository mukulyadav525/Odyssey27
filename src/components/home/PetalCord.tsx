"use client";

import { useEffect, useId, useRef } from "react";
import { wedding } from "@/content/fest";
import { prefersStill } from "@/lib/hooks";

const cordLength = 56;

function releasePetals() {
  if (prefersStill() || document.querySelector(".petal-rain")) return;
  const layer = document.createElement("div");
  layer.className = "petal-rain";
  layer.ariaHidden = "true";
  document.body.append(layer);
  const petals = Array.from({ length: 66 }, () => {
    const petal = document.createElement("i");
    layer.append(petal);
    const left = Math.random() * 100;
    const drift = Math.random() * 24 - 12;
    const size = 0.5 + Math.random();
    return petal.animate([
      { transform: `translate(${left}vw,-3rem) rotate(0deg) scale(${size})` },
      { transform: `translate(${left + drift}vw,48vh) rotate(210deg) scale(${size},.5)` },
      { transform: `translate(${left - drift}vw,105vh) rotate(510deg) scale(${size})` },
    ], { delay: Math.random() * 950, duration: 2600 + Math.random() * 1800, fill: "both" }).finished;
  });
  Promise.allSettled(petals).then(() => layer.remove());
}

export function PetalCord({ side, onUse }: { side: "left" | "right"; onUse: () => void }) {
  const cordId = useId();
  const cord = useRef<SVGPathElement>(null);
  const tassel = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  const pulled = useRef(false);
  const origin = useRef<{ x: number; y: number } | null>(null);
  const position = useRef({ x: 0, y: 0 });
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function draw(x: number, y: number) {
    position.current = { x, y };
    cord.current?.setAttribute("d", `M0 0 Q${x * .18} ${cordLength * .6 + y * .65} ${x} ${cordLength + y}`);
    if (tassel.current) tassel.current.style.transform = `translate(${x}px,${y}px) rotate(${-x / 2}deg)`;
  }

  function release() {
    if (!origin.current) return;
    origin.current = null;
    if (prefersStill()) return draw(0, 0);
    const { x, y } = position.current;
    const start = performance.now();
    function settle(now: number) {
      const progress = Math.max(0, now - start) / 380;
      if (progress >= 1) return draw(0, 0);
      const remaining = (1 - progress) ** 3;
      draw(x * remaining, y * remaining);
      frame.current = requestAnimationFrame(settle);
    }
    frame.current = requestAnimationFrame(settle);
  }

  return (
    <div className="cord" data-side={side}>
      <svg width="2" height={cordLength} aria-hidden="true">
        <defs><path id={cordId} ref={cord} d={`M0 0 V${cordLength}`} fill="none" /></defs>
        <use href={`#${cordId}`} className="cord-edge" />
        <use href={`#${cordId}`} className="cord-thread" />
        <use href={`#${cordId}`} className="cord-stitch" />
      </svg>
      <button ref={tassel} type="button" className="latkan" aria-label={wedding.pull}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          cancelAnimationFrame(frame.current);
          pulled.current = false;
          origin.current = { x: event.clientX - position.current.x, y: event.clientY - position.current.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          if (!origin.current || !event.isPrimary) return;
          const x = Math.max(-55, Math.min(55, event.clientX - origin.current.x));
          const y = Math.max(0, Math.min(95, event.clientY - origin.current.y));
          if (y > 24) pulled.current = true;
          draw(x, y);
        }}
        onPointerUp={event => {
          if (origin.current && event.isPrimary && pulled.current) releasePetals();
          release();
        }}
        onLostPointerCapture={release}
        onClick={event => {
          onUse();
          if (event.detail === 0 || !pulled.current) releasePetals();
        }}>
        <img src="/img/latkan.webp" draggable={false} alt="" />
      </button>
    </div>
  );
}
