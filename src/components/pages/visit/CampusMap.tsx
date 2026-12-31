"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { days } from "@/content/events";
import type { MapSession } from "@/lib/fest/model";
import { clockTime } from "@/lib/fest/presentation";
import { usePublicFeed } from "@/lib/fest/public-client";
import { places } from "@/content/campus-plan";
import { stops, type MapStop } from "@/content/getting-here";
import { prefersStill } from "@/lib/hooks";
import { Name } from "@/components/Name";
import type { CampusScene } from "./campus-scene";

const SHOWN = 6;

/** What happens at a stop, over both days, first thing first. */
function programme(stop: MapStop, sessions: MapSession[]) {
  return days.flatMap(({ day, name }) => [
    ...sessions.filter((session) => session.dayIndex === day - 1 && stop.venues.includes(session.venue)).map((session) => ({ label: `${name}, ${clockTime(session.startMinute)}`, title: session.title, note: session.venue })),
    ...(stop.always ?? []).filter((item) => (item.day ?? 1) === day).map((item) => ({ ...item, label: item.day ? `${name}, ${item.label.toLowerCase()}` : "Both days" })),
  ]);
}

/** The 3D campus. The model draws the ground; the name tags are real buttons placed over it. */
export function CampusMap() {
  const [stopId, setStopId] = useState("mandap");
  const [failed, setFailed] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const scene = useRef<CampusScene | null>(null);
  const stop = stops.find((item) => item.id === stopId) ?? stops[0];
  const programmePanel = useRef<HTMLElement>(null);
  const { items, error } = usePublicFeed("map", programmePanel);
  const now = programme(stop, items ?? []);

  useEffect(() => {
    let gone = false;
    const element = canvas.current, holder = tags.current;
    if (!element || !holder) return;
    import("./campus-scene")
      .then(({ createCampusScene }) => {
        if (gone) return;
        scene.current = createCampusScene(element, holder, prefersStill());
        scene.current.select("mandap");
      })
      .catch(() => setFailed(true));
    return () => {
      gone = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const choose = (id: string) => {
    setStopId(id);
    scene.current?.select(id);
    scene.current?.fly(id);
  };

  return (
    <div className="wrap campus">
      <div className="campus-view">
        <canvas ref={canvas} aria-label="3D map of the campus. Drag to turn it." role="img" />
        <div ref={tags} className="campus-tags">
          {stops.map((item) => (
            <button key={item.id} type="button" data-stop={item.id} className="campus-tag" aria-pressed={item.id === stopId} onClick={() => choose(item.id)}>{item.short}</button>
          ))}
          {!failed && places.map(({ name }) => <span key={name} data-place={name} className="campus-place">{name}</span>)}
        </div>
        {!failed && (
          <div className="campus-tools">
            <button type="button" className="round" aria-label="Zoom in" onClick={() => scene.current?.zoom(0.8)}><svg viewBox="0 0 24 24" aria-hidden><path d="M12 5v14M5 12h14" /></svg></button>
            <button type="button" className="round" aria-label="Zoom out" onClick={() => scene.current?.zoom(1.25)}><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14" /></svg></button>
            <button type="button" className="round" aria-label="Turn the map" onClick={() => scene.current?.turn()}><svg viewBox="0 0 24 24" aria-hidden><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v4h-4" /></svg></button>
            <button type="button" className="pill" onClick={() => scene.current?.reset()}>Reset</button>
            <span className="campus-north" aria-hidden><svg viewBox="0 0 24 24"><path d="M12 2.5 17 20l-5-3.4L7 20Z" /></svg><b>N</b></span>
          </div>
        )}
        {failed && <p className="card night">Your browser could not draw the 3D map. Pick a stop above to see what is on.</p>}
      </div>
      <section ref={programmePanel} className="card cream campus-panel" aria-live="polite">
        <div key={`${stop.id}-about`} className="campus-info"><h2><Name text={stop.name} /></h2><p>{stop.text}</p></div>
        <ul key={`${stop.id}-list`}>{now.slice(0, SHOWN).map((item) => <li key={item.label + item.title}><span className="label accent">{item.label}</span><strong>{item.title}</strong><span>{item.note}</span></li>)}
          {now.length > SHOWN && <li><Link href="/schedule">{now.length - SHOWN} more on the schedule</Link></li>}
          {error && !items && <li>The live schedule is temporarily unavailable.</li>}
          {!items && !error && <li>Loading schedule…</li>}
          {items && now.length === 0 && <li>Nothing planned here yet.</li>}
        </ul>
        <button type="button" className="btn btn-maroon" onClick={() => { scene.current?.walk(stop.id); canvas.current?.scrollIntoView({ block: "center", behavior: "smooth" }); }}>Walk me there</button>
      </section>
    </div>
  );
}
