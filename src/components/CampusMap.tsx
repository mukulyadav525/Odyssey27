"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { stops } from "@/content/campus";
import { days, running } from "@/content/events";
import { prefersStill } from "@/lib/hooks";
import type { CampusScene } from "./campus-scene";
import { Page } from "./Page";
import { Box, Button, fit, Note, OUTLINE, place, Text, Title } from "./design";

const LABELS = ["Next up", "Later"];

/** The 3D campus. The model draws the ground; names and cards are real buttons placed over it. */
export function CampusMap() {
  const [stopId, setStopId] = useState("mandap");
  const [day, setDay] = useState<1 | 2>(1);
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const scene = useRef<CampusScene | null>(null);
  const stop = stops.find((item) => item.id === stopId) ?? stops[0];

  useEffect(() => {
    let gone = false;
    const element = canvas.current, holder = tags.current;
    if (!element || !holder) return;
    import("./campus-scene")
      .then(({ createCampusScene }) => {
        if (!gone) scene.current = createCampusScene(element, holder, new Map(stops.map((item) => [item.id, item.at])), prefersStill());
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const here = running(day).filter(({ session }) => stop.venues?.includes(session.venue));
  const on = [
    ...here.map(({ event, session }, i) => ({ label: LABELS[Math.min(i, 1)], title: event.name, note: `${session.from} to ${session.to}`, href: `/events/${event.slug}`, venue: stop.card ? "" : session.venue })),
    ...(stop.always ?? []).filter((item) => !item.day || item.day === day).map((item) => ({ ...item, href: "", venue: "" })),
  ];
  const name = stop.name.toLowerCase();
  const text = stop.text ?? (here.length ? `${here.length} ${here.length === 1 ? "event" : "events"} here on ${days[day - 1].name.split(" ")[0]}.` : `Nothing planned here on ${days[day - 1].name.split(" ")[0]}.`);
  // More than three events take another row, and everything below moves down with it.
  const more = Math.max(0, Math.ceil(on.length / 3) - 1) * 165;
  return (
    <Page tint="indigo" end={2560 + more} sky={3090 + more} mandala={-765}>
      <Title as="h1" write text="campus map" at={[450, 210.2]} size={190} />
      <Text at={[460, 460, 1000]} size={32} weight={500} align="center">Every venue, every stall, one walk. Tap a stop to see what’s on.</Text>
      <Box at={[0, 540, 1920, 1420]} className="campus keep">
        <Box at={[110, 420, 1700, 900]} className="campus-glow" />
        <canvas ref={canvas} className="at" style={place([0, 0, 1920, 1420])} role="img" aria-label="3D sketch of the campus. Drag to turn it." />
        <div ref={tags} className="campus-tags">
          {stops.map((item) => {
            const chosen = item.id === stopId;
            const { card, roof } = item;
            return (
              <div key={item.id} data-anchor={item.id} className="campus-anchor">
                {card && (
                  <>
                    <span className="at" style={place([-1.5, -card.stem, 3, card.stem], { background: chosen ? "#f0a93b" : "#fbe8cf" })} />
                    <button type="button" className="at campus-card" aria-pressed={chosen} style={place([card.left, -card.stem - 77, card.width, 77])} onClick={() => setStopId(item.id)}>
                      <Text as="span" at={[18, 9]} size={24} weight={800} color="#5d1004" className="nowrap">{card.title}</Text>
                      <Text as="span" at={[18, 42]} size={18} weight={500} color="#a6133a" className="nowrap">{card.line}</Text>
                    </button>
                  </>
                )}
                {roof && <button type="button" className="at campus-roof" aria-pressed={chosen} style={place([roof[0] - 80, roof[1] - 22, 160, 44])} onClick={() => setStopId(item.id)}>{item.name}</button>}
              </div>
            );
          })}
        </div>
      </Box>
      {days.map((item, i) => (
        <Button key={item.day} at={[163 + i * 229, 620, i ? 190 : 214, day === item.day ? 69 : 73]} size={24} pressed={day === item.day} {...(day === item.day ? { bg: "#f0a93b" } : OUTLINE)} onClick={() => setDay(item.day)}>{item.name}</Button>
      ))}
      {!failed && (
        <Box at={[1685, 620, 68, 228]}>
          {[["Zoom in", () => scene.current?.zoom(1.25)], ["Zoom out", () => scene.current?.zoom(0.8)], ["Turn the map", () => scene.current?.turn()]].map(([label, act], i) => (
            <Button key={label as string} at={[0, i * 80, 68, 68]} size={32} bg="#2a1650" color="#fbe8cf" line="#fbe8cf" label={label as string} onClick={act as () => void}>
              {i === 2 ? <svg className="turn" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M26 16a10 10 0 1 1-3-7.2M23 3v6h-6" /></svg> : i ? "–" : "+"}
            </Button>
          ))}
        </Box>
      )}
      <Box as="section" at={[163, 2010, 1594, 330 + more]} bg="#fbe8cf" round={32}>
        <div aria-live="polite">
          <Title text={name} at={[50, 44.6]} size={fit(name, 120, 640)} color="#5d1004" />
          <Text at={[54, 195, 620]} size={30} color="#5d1004">{text}</Text>
          <ul>
            {on.map((item, i) => (
              <Box as="li" key={item.title} at={[735 + (i % 3) * 275, 60 + Math.floor(i / 3) * 165, 265, 150]}>
                <Box at={[0, 0, 2, on.length > 3 ? 150 : 200]} bg="#d9b99b" />
                <Text as="div" at={[25, 0]} size={22} weight={700} color="#a6133a" className="nowrap">{item.label}</Text>
                <Text as="h3" at={[25, 35, 240]} size={item.title.length > 14 ? 26 : 32} weight={800} line={item.title.length > 14 ? 115 : 138} color="#5d1004">{item.href ? <Link href={item.href}>{item.title}</Link> : item.title}</Text>
                <Text at={[25, 100, 235]} size={20} weight={500} line={120} color="#8a5a48">{item.note}{item.venue && <><br />{item.venue}</>}</Text>
              </Box>
            ))}
          </ul>
        </div>
        <Button at={[on.length > 3 ? 54 : 760, 225, 239, 69]} size={24} bg="#5d1004" color="#fbe8cf" onClick={() => { scene.current?.walk(stop.at); canvas.current?.scrollIntoView({ block: "center", behavior: prefersStill() ? "auto" : "smooth" }); }}>Walk me there</Button>
      </Box>
      <Note at={[163, 2375 + more, 1010, 46]}>Building positions are a sketch. Check them against the official campus plan before launch.</Note>
    </Page>
  );
}
