"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { prefersStill, useScrollProgress } from "@/lib/hooks";
import { Word } from "../Word";
import { Wordmark } from "../Wordmark";
import type { HeroScene } from "./hero-scene";

const range = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

/** The opening. Scrolling moves the camera over the rooftops while sunset turns to night and the lanterns go up. */
export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const invite = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const progress = useRef(0);
  const [live, setLive] = useState(false);
  const [days, setDays] = useState<number | null>(null);

  const section = useScrollProgress<HTMLElement>((value) => {
    progress.current = value;
    scene.current?.setProgress(value);
    const leave = range(value, 0.14, 0.42);
    const arrive = range(value, 0.5, 0.68);
    if (mark.current) {
      mark.current.style.opacity = String(1 - leave);
      mark.current.style.transform = `translateY(${leave * -9}vh)`;
      mark.current.style.visibility = leave === 1 ? "hidden" : "visible";
    }
    if (invite.current) {
      invite.current.style.opacity = String(arrive);
      invite.current.style.transform = `translateY(${(1 - arrive) * 6}vh)`;
      invite.current.style.visibility = arrive === 0 ? "hidden" : "visible";
    }
  });

  useEffect(() => {
    setDays(Math.max(0, Math.ceil((Date.parse(site.startsAt) - Date.now()) / 86_400_000)));
    if (prefersStill() || !canvas.current) return;
    let gone = false;
    const element = canvas.current;
    import("./hero-scene")
      .then(({ createHeroScene }) => createHeroScene(element))
      .then((made) => {
        if (gone) return made.dispose();
        scene.current = made;
        made.setProgress(progress.current);
        setLive(true);
      })
      .catch(() => {
        // No WebGL: the still picture underneath stays.
      });
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section ref={section} className={`hero ${live ? "hero-live" : ""}`}>
      <div className="hero-stage">
        <div className="hero-still" aria-hidden>
          <img className="hs-sky" src="/img/sky.webp" alt="" fetchPriority="high" />
          <img className="hs-roofs" src="/img/roofs.webp" alt="" />
          <img className="hs-elephant hs-left" src="/img/elephant.webp" alt="" />
          <img className="hs-elephant hs-right" src="/img/elephant.webp" alt="" />
        </div>
        <canvas ref={canvas} aria-hidden />
        <div className="hero-shade" aria-hidden />
        <div ref={mark} className="hero-mark">
          <h1><Wordmark gradient /></h1>
          <div className="hero-base">
            <p>{site.dates}<span>IIIT-Delhi, Okhla</span></p>
            <Link className="btn btn-gold" href="/passes">Get your pass</Link>
          </div>
        </div>
        <div ref={invite} className="hero-invite">
          <p className="hero-invite-title"><Word text="you are invited" still /></p>
          <p className="hero-invite-line">Two days. Over 50 events. Every guest is family.</p>
          {days !== null && days > 0 && <p className="hero-days"><strong>{days}</strong> {days === 1 ? "day" : "days"} to the wedding</p>}
        </div>
      </div>
      <div className="swirl hero-swirl" aria-hidden />
    </section>
  );
}
