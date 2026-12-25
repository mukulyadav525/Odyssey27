"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { rooms } from "@/content/site";
import { prefersStill, useSeen } from "@/lib/hooks";
import { Word } from "./Word";

const LIGHT_WALLS = ["#f0a93b", "#fbe8cf"];

const roomIndex = (position: number) => ((position % rooms.length) + rooms.length) % rooms.length;

function foldAngle(position: number, turn: number) {
  const offset = roomIndex(position - turn);
  const otherAngle = 270 / (rooms.length - 1);
  const turns = Math.floor((position - turn) / rooms.length);
  const center = offset === 0 ? 0 : 45 + (offset - 0.5) * otherAngle;
  // Positive, so the next room comes in from the right, the way its arrow points.
  return turns * 360 + center;
}

export function PopupCard({ onLeave }: { onLeave?: () => void }) {
  const [holder, seen] = useSeen<HTMLDivElement>("0px 0px -30% 0px");
  const [open, setOpen] = useState(false);
  const [asList, setAsList] = useState(false);
  const [phone, setPhone] = useState(false);
  const [turn, setTurn] = useState(0);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    const phone = matchMedia("(max-width: 860px)").matches;
    setPhone(phone);
    if (phone || prefersStill()) setAsList(true);
  }, []);
  useEffect(() => {
    if (!seen) return;
    const timer = setTimeout(() => setOpen(true), 350);
    return () => clearTimeout(timer);
  }, [seen]);

  const current = roomIndex(turn);
  const show = (index: number) => {
    const distance = roomIndex(index - current);
    setTurn(turn + (distance > rooms.length / 2 ? distance - rooms.length : distance));
  };
  const step = (direction: number) => setTurn(value => value + direction);

  return (
    <div ref={holder} className={`popup ${open ? "is-open" : ""}`}>
      <div className="popup-controls">
        {!asList && (
          <>
            <button type="button" className="round" onClick={() => step(-1)} aria-label="Previous room"><svg viewBox="0 0 24 24" aria-hidden><path d="M19 12H5M11 6l-6 6 6 6" /></svg></button>
            <div className="pills">
              {rooms.map((room, i) => (
                <button key={room.name} type="button" className="pill" aria-pressed={i === current} onClick={() => show(i)}>{room.name}</button>
              ))}
            </div>
            <button type="button" className="round" onClick={() => step(1)} aria-label="Next room"><svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
          </>
        )}
        <button type="button" className="pill pill-list" onClick={() => setAsList(!asList)}>{asList ? "Show the pop-up card" : "Show as a list"}</button>
      </div>
      {asList ? (
        <div className="popup-list">
          {rooms.map((room) => (
            <nav key={room.name} aria-label={room.name}>
              <details open={!phone || room === rooms[0]}>
                <summary><h3>{room.name}</h3><p>{room.line}</p></summary>
                {room.pages.map((page) => <Link key={page.href} href={page.href} onClick={onLeave}>{page.name}</Link>)}
              </details>
            </nav>
          ))}
        </div>
      ) : (
        <div
          className="popup-stage"
          onPointerCancel={() => { drag.current = null; }}
          onPointerDown={(event) => { drag.current = event.clientX; }}
          onPointerUp={(event) => {
            if (drag.current === null) return;
            const moved = event.clientX - drag.current;
            drag.current = null;
            if (Math.abs(moved) > 60) step(moved < 0 ? 1 : -1);
          }}
        >
          <div className="popup-card">
            {rooms.map((room, index) => {
              const isFront = index === current;
              const wallInk = LIGHT_WALLS.includes(room.wall) ? "#5d1004" : "#fbe8cf";
              return (
                <div key={room.name} className={`quad ${isFront ? "front" : ""}`} inert={!isFront} style={{ "--at": `${foldAngle(index, turn)}deg` } as CSSProperties}>
                  <div className="quad-floor" style={{ "--floor": room.floor } as CSSProperties} />
                  <div className="wall wall-left" style={{ background: room.wall, color: wallInk }}>
                    <h3><Word text={room.name.toLowerCase()} still /></h3>
                    <p>{room.line}</p>
                  </div>
                  <div className="wall wall-right" style={{ background: room.side, color: room.sideInk }}>
                    <nav aria-label={room.name} className={room.pages.length > 6 ? "many" : ""}>
                      {room.pages.map((page) => (
                        <Link key={page.href} href={page.href} onClick={onLeave} draggable={false}>
                          {page.name}
                          <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                        </Link>
                      ))}
                    </nav>
                  </div>
                  {index === 0 && <div className="wall wall-cover"><img src="/img/odyssey-logo.webp" alt="" /><Word text="step inside" still /></div>}
                  {index === 0 && <img className="stand stand-roofs" src="/img/roofs.webp" alt="" draggable={false} />}
                  <img className={`stand stand-figure fig-${index}`} src={room.picture} alt="" draggable={false} />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
