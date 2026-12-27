"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { rooms } from "@/content/site";
import { prefersStill, useSeen } from "@/lib/hooks";
import { Word } from "./Word";

const LIGHT_WALLS = ["#f0a93b", "#fbe8cf"];

/**
 * The pop-up card. Four rooms are built around one centre spine, a quarter turn apart.
 * The site has six sections, so the room that is about to turn into view is filled just before it moves.
 */
export function PopupCard() {
  const [holder, seen] = useSeen<HTMLDivElement>("0px 0px -30% 0px");
  const [open, setOpen] = useState(false);
  const [asList, setAsList] = useState(false);
  const [turn, setTurn] = useState(0);
  const [filled, setFilled] = useState([0, 1, 2, 5]);
  const drag = useRef<number | null>(null);

  useEffect(() => {
    if (prefersStill()) setAsList(true);
  }, []);
  useEffect(() => {
    if (!seen) return;
    const timer = setTimeout(() => setOpen(true), 350);
    return () => clearTimeout(timer);
  }, [seen]);

  const front = ((turn % 4) + 4) % 4;
  const current = filled[front];

  const show = (room: number, direction?: 1 | -1) => {
    if (room === current) return;
    const way = direction ?? (room > current ? 1 : -1);
    const next = turn + way;
    const quadrant = ((next % 4) + 4) % 4;
    setFilled((before) => before.map((value, i) => (i === quadrant ? room : value)));
    setTurn(next);
  };
  const step = (way: 1 | -1) => show((current + way + rooms.length) % rooms.length, way);

  return (
    <div ref={holder} className={`popup ${open ? "is-open" : ""}`}>
      {asList ? (
        <div className="popup-list">
          {rooms.map((room) => (
            <nav key={room.name} aria-label={room.name}>
              <h3>{room.name}</h3>
              <p>{room.line}</p>
              {room.pages.map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}
            </nav>
          ))}
        </div>
      ) : (
        <div className="popup-view">
          <div
            className="popup-stage"
            onPointerDown={(event) => { drag.current = event.clientX; }}
            onPointerMove={(event) => {
              // Once it is a drag, the stage takes the pointer, so letting go over a link turns the card and doesn't open the page.
              if (drag.current !== null && Math.abs(event.clientX - drag.current) > 10) event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerCancel={() => { drag.current = null; }}
            onPointerUp={(event) => {
              if (drag.current === null) return;
              const moved = event.clientX - drag.current;
              drag.current = null;
              if (Math.abs(moved) > 60) step(moved < 0 ? 1 : -1);
            }}
          >
            <div className="popup-card" style={{ "--turn": `${turn * -90}deg` } as CSSProperties}>
              {filled.map((roomIndex, quadrant) => {
                const room = rooms[roomIndex];
                const isFront = quadrant === front;
                const wallInk = LIGHT_WALLS.includes(room.wall) ? "#5d1004" : "#fbe8cf";
                return (
                  <div key={quadrant} className={`quad ${isFront ? "front" : ""}`} inert={!isFront} style={{ "--at": `${quadrant * 90}deg` } as CSSProperties}>
                    <div className="quad-floor" style={{ "--floor": room.floor } as CSSProperties} />
                    <div className="wall wall-left" style={{ background: room.wall, color: wallInk }}>
                      <span className="wall-arch" />
                      <h3><Word text={room.name.toLowerCase()} still /></h3>
                      <p>{room.line}</p>
                    </div>
                    <div className="wall wall-right" style={{ background: room.side, color: room.sideInk }}>
                      <nav aria-label={room.name} className={room.pages.length > 6 ? "many" : ""}>
                        {room.pages.map((page) => (
                          <Link key={page.href} href={page.href} draggable={false}>
                            {page.name}
                            <svg viewBox="0 0 24 24" aria-hidden><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                          </Link>
                        ))}
                      </nav>
                    </div>
                    {quadrant === 0 && <div className="wall wall-cover"><img src="/img/emblem.webp" alt="" /><Word text="step inside" still /></div>}
                    <img className="stand stand-roofs" src="/img/roofs.webp" alt="" draggable={false} />
                    <img className={`stand stand-figure fig-${roomIndex}`} src={room.picture} alt="" draggable={false} />
                  </div>
                );
              })}
            </div>
          </div>
          <button type="button" className="round popup-back" onClick={() => step(-1)} aria-label="Previous room"><svg viewBox="0 0 24 24" aria-hidden><path d="M15 5l-7 7 7 7" /></svg></button>
          <button type="button" className="round popup-next" onClick={() => step(1)} aria-label="Next room"><svg viewBox="0 0 24 24" aria-hidden><path d="M9 5l7 7-7 7" /></svg></button>
        </div>
      )}
      <div className="popup-controls">
        {!asList && (
          <div className="pills">
            {rooms.map((room, i) => (
              <button key={room.name} type="button" className="pill" aria-pressed={i === current} onClick={() => show(i)}>{room.name}</button>
            ))}
          </div>
        )}
        <button type="button" className="pill pill-list" onClick={() => setAsList(!asList)}>{asList ? "Show the pop-up card" : "Show as a list"}</button>
      </div>
    </div>
  );
}
