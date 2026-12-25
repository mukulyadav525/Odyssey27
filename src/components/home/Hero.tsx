"use client";

import { PassInvite } from "./PassInvite";
import { useEffect, useRef, useState } from "react";
import { homeInvitation, wedding } from "@/content/fest";
import { site } from "@/content/site";
import { prefersStill, useScrollProgress } from "@/lib/hooks";
import type { createHeroScene } from "./hero-3d";
import { followSkyline } from "./hero-scene";
import { Word } from "../Word";
import { Wordmark } from "../Wordmark";

const inviteLight = (progress: number) => Math.min(1, Math.max(0, (progress - .12) * 2.6));

const ambientPetals = [
  { left: "9%", delay: "-2s", duration: "16s" },
  { left: "23%", delay: "-10s", duration: "20s" },
  { left: "38%", delay: "-6s", duration: "17s" },
  { left: "58%", delay: "-14s", duration: "22s" },
  { left: "72%", delay: "-8s", duration: "18s" },
  { left: "84%", delay: "-12s", duration: "21s" },
  { left: "94%", delay: "-4s", duration: "19s" },
];

export function Hero() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof createHeroScene>> | null>(null);
  const progress = useRef(0);
  const [live, setLive] = useState(false);
  const section = useScrollProgress<HTMLElement>((value, element) => {
    progress.current = value;
    element.style.setProperty("--hero-travel", String(value));
    const light = inviteLight(value);
    element.style.setProperty("--invite-light", String(light));
    scene.current?.setProgress(value, light);
  });
  const [minutesLeft, setMinutesLeft] = useState<number | null>(null);

  useEffect(() => {
    const startsAt = Date.parse(site.startsAt);
    if (Number.isNaN(startsAt)) return;
    let timer = 0;
    function updateCountdown() {
      const remaining = Math.max(0, startsAt - Date.now());
      setMinutesLeft(Math.ceil(remaining / 60_000));
      if (remaining > 0) {
        timer = window.setTimeout(updateCountdown, remaining % 60_000 || 60_000);
      }
    }
    updateCountdown();
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const smallScreen = matchMedia("(max-width: 860px), (max-height: 560px)").matches;
    if (prefersStill() || smallScreen || !canvas.current) return stage.current ? followSkyline(stage.current) : undefined;
    let cancelled = false;
    let stopFallback: (() => void) | undefined;
    const element = canvas.current;
    import("./hero-3d")
      .then((module) => module.createHeroScene(element))
      .then((created) => {
        if (cancelled) return created.dispose();
        scene.current = created;
        created.setProgress(progress.current, inviteLight(progress.current));
        setLive(true);
      })
      .catch(() => {
        if (!cancelled && stage.current) stopFallback = followSkyline(stage.current);
      });
    return () => {
      cancelled = true;
      stopFallback?.();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <section ref={section} className={live ? "hero hero-live" : "hero"}>
      <div className="hero-stage" ref={stage}>
        <div className="hero-still">
          <img className="hs-sky" src="/img/sky.webp" alt="" fetchPriority="high" />
          <div className="invite-landscape invite-landscape-live" aria-hidden="true" />
          <img className="hs-distant" src="/img/roofs.webp" alt="" />
          <div className="winter-mist" aria-hidden="true" />
          <div className="hero-mark">
            <div className="hero-title">
              <p className="hero-when"><strong>{site.dates}</strong><span>{site.place}</span></p>
              <h1>
                <span><Wordmark part="top" /></span>
                <span><Wordmark part="bottom" /></span>
              </h1>
            </div>
          </div>
          <img className="hs-roofs" src="/img/roofs.webp" alt="" />
          <img className="hs-elephant hs-left" src="/img/elephant.webp" alt="" />
          <img className="hs-elephant hs-right" src="/img/elephant.webp" alt="" />
        </div>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="hero-shade" aria-hidden />
        <div className="hero-arrival-floor" aria-hidden="true" />
        <div className="ambient-petals" aria-hidden="true">
          {ambientPetals.map(({ left, delay, duration }) => (
            <i key={left} style={{ left, animationDelay: delay, animationDuration: duration }} />
          ))}
        </div>
        <div className="hero-base">
          <PassInvite />
        </div>
        <div className="clouds" aria-hidden="true">
          <img src="/img/finalcloud3.svg" alt="" />
          <img src="/img/finalcloud2.svg" alt="" />
          <img src="/img/finalcloud1.svg" alt="" />
          <img src="/img/finalcloud.svg" alt="" />
        </div>
      </div>
      <section className="hero-invite" aria-labelledby="hero-welcome">
        <div className="invite-landscape invite-landscape-still" aria-hidden="true">
          <img className="town-distant" src="/img/roofs.webp" alt="" />
          <img className="town-near" src="/img/roofs.webp" alt="" />
        </div>
        <img className="invite-peacock" src="/img/mor.svg" alt="" />
        <img className="invite-elephant" src="/img/elephant-pair.svg" alt="" />
        <div className="invite-content">
          <img src="/img/flourish.svg" className="flourish" alt="" />
          <h2 id="hero-welcome" className="welcome"><Word text={homeInvitation} still /></h2>
          {!site.startsAt && (
            <div className="baraat">
              <p>{wedding.countdownIntro}</p>
              <div className="hero-countdown" aria-hidden="true">
                {wedding.countdown.map((label) => <div key={label} className="countdown-pennant"><span className="pennant-label">{label}</span><b>?</b></div>)}
              </div>
              <p className="baraat-soon"><strong>{wedding.dateSoon}</strong><span>{wedding.dateSoonNote}</span></p>
            </div>
          )}
          {minutesLeft !== null && minutesLeft > 0 && (
            <div className="baraat">
              <p id="baraat-time">{wedding.countdownIntro}</p>
              <dl className="hero-countdown" aria-labelledby="baraat-time">
                {[
                  { label: wedding.countdown[0], value: Math.floor(minutesLeft / 1440) },
                  { label: wedding.countdown[1], value: Math.floor(minutesLeft / 60) % 24 },
                  { label: wedding.countdown[2], value: minutesLeft % 60 },
                ].map(({ label, value }) => (
                  <div key={label} className="countdown-pennant">
                    <dt>{label}</dt>
                    <dd key={value}>{String(value).padStart(2, "0")}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
