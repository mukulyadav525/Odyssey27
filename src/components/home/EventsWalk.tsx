"use client";

import { animate, stagger, utils } from "animejs";
import Link from "next/link";
import { useEffect } from "react";
import { categories, eventCount } from "@/content/functions";
import { wedding } from "@/content/fest";
import { prefersStill, useScrollProgress } from "@/lib/hooks";
import { Heading } from "../Heading";

export function EventsWalk() {
  const section = useScrollProgress<HTMLElement>((progress, element) => {
    const track = element.querySelector<HTMLDivElement>(".walk-track");
    if (!track) return;
    const hiddenWidth = track.scrollWidth - track.clientWidth;
    element.style.height = `calc(100svh + ${hiddenWidth}px)`;
    track.scrollLeft = progress * hiddenWidth;
    element.style.setProperty("--walk-progress", String(progress));
  });

  useEffect(() => {
    const walk = section.current;
    if (!walk || prefersStill()) return;
    const eventWindows = walk.querySelectorAll(".window");
    utils.set(walk.querySelectorAll(".window-arch"), { opacity: 0, translateY: 90, scale: 0.9 });
    utils.set(walk.querySelectorAll(".window-text > *"), { opacity: 0, translateY: 28 });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.filter((entry) => entry.isIntersecting).forEach(({ target }, order) => {
          const delay = order * 130;
          animate(target.querySelectorAll(".window-arch"), { opacity: 1, translateY: 0, scale: 1, duration: 1100, delay, ease: "outExpo" });
          animate(target.querySelectorAll(".window-text > *"), { opacity: 1, translateY: 0, duration: 800, delay: stagger(120, { start: delay + 300 }), ease: "outBack" });
          observer.unobserve(target);
        });
      },
      { threshold: 0.25 },
    );
    eventWindows.forEach((eventWindow) => observer.observe(eventWindow));
    return () => observer.disconnect();
  }, [section]);

  return (
    <section ref={section} className="walk">
      <div className="walk-stage">
        <div className="wrap walk-intro">
          <Heading text="events" />
          <Link className="btn btn-cream" href="/schedule">{wedding.schedule}</Link>
        </div>
        <div className="walk-horizon">
          <div className="walk-track">
            {categories.map((category) => (
              <Link key={category.slug} href={`/events/${category.slug}`} className="window">
                <div className="window-arch">
                  <img className="window-picture" src={category.picture} alt="" loading="lazy" />
                  <img src={`/img/gate-${category.slug}.webp`} alt="" loading="lazy" />
                </div>
                <div className="window-text">
                  <h3>{category.name}</h3>
                  <p>{category.line}</p>
                  <p className="event-count">{eventCount(category)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
