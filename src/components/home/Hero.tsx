"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { prefersStill, useScrollProgress } from "@/lib/hooks";
import { Word } from "../Word";
import { Wordmark } from "../Wordmark";
import { Countdown } from "./Countdown";
import type { HeroScene } from "./hero-scene";

const range = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

/**
 * The opening. Scrolling moves the camera over the rooftops while the sunset turns to golden light,
 * and the invitation comes in with the countdown.
 */
export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const invite = useRef<HTMLDivElement>(null);
  const gold = useRef<HTMLDivElement>(null);
  const gate = useRef<HTMLDivElement>(null);
  const scene = useRef<HeroScene | null>(null);
  const progress = useRef(0);
  const [live, setLive] = useState(false);

  const section = useScrollProgress<HTMLElement>((value) => {
    progress.current = value;
    scene.current?.setProgress(value);
    const leave = range(value, 0.12, 0.38);
    const arrive = range(value, 0.42, 0.62);
    // Without the 3D sky, this is what turns the still picture golden.
    if (gold.current) gold.current.style.opacity = String(range(value, 0.06, 0.5));
    if (mark.current) {
      mark.current.style.opacity = String(1 - leave);
      mark.current.style.transform = `translateY(${leave * -9}vh)`;
      mark.current.style.visibility = leave === 1 ? "hidden" : "visible";
    }
    if (gate.current) {
      // The two sides of the painted gate come in from the edges and meet the invitation.
      const shut = range(value, 0.28, 0.6);
      gate.current.style.setProperty("--away", String((1 - shut) ** 2));
      gate.current.style.visibility = shut === 0 ? "hidden" : "visible";
    }
    if (invite.current) {
      invite.current.style.opacity = String(arrive);
      invite.current.style.transform = `translateY(${(1 - arrive) * 6}vh)`;
      invite.current.style.visibility = arrive === 0 ? "hidden" : "visible";
    }
  });

  useEffect(() => {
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
          <div ref={gold} className="hs-gold" />
          <img className="hs-roofs" src="/img/roofs.webp" alt="" />
          <img className="hs-elephant hs-left" src="/img/elephant.webp" alt="" />
          <img className="hs-elephant hs-right" src="/img/elephant.webp" alt="" />
        </div>
        <canvas ref={canvas} aria-hidden />
        <div ref={mark} className="hero-mark">
          <h1><Wordmark gradient /></h1>
          <div className="hero-base">
            <p className="hero-line">The biggest wedding of the season</p>
            <p>{site.startsAt ? site.dates : "Dates revealing soon"}, IIIT-Delhi</p>
            <Link className="btn btn-cream" href="/passes">Get your pass</Link>
          </div>
        </div>
        <div ref={gate} className="hero-gate" aria-hidden>
          {["left", "right"].map((side) => (
            <div key={side} className={`gate-side gate-${side}`}>
              <img className="gate-arch" src="/img/landing/gate.svg" alt="" />
              <img className="gate-elephant" src="/img/elephant-blue.webp" alt="" />
            </div>
          ))}
        </div>
        <div ref={invite} className="hero-invite">
          <p className="hero-invite-title"><Word text="you are invited" still /></p>
          <p className="hero-invite-line">Two days. One campus. Every guest is family.</p>
          <Countdown />
          <Link className="btn btn-rani btn-large" href="/passes">Get your pass</Link>
        </div>
      </div>
      <div className="swirl hero-swirl" aria-hidden />
    </section>
  );
}
