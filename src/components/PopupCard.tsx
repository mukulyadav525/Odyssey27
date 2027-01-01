"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { rooms } from "@/content/site";
import { prefersStill, useSeen } from "@/lib/hooks";
import { Word } from "./Word";

const DEGREES_PER_PIXEL = .25;

function PaperInk() {
  return (
    <svg className="paper-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d="M3 97V28L6.5 19.5 18 14.5 34 11 50 3 66 11 82 14.5 93.5 19.5 97 28V97Z" />
    </svg>
  );
}
function Arrow({ way }: { way: 1 | -1 }) {
  return <svg viewBox="0 0 24 24" aria-hidden><path d={way === 1 ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} /></svg>;
}

const TURN_WAYS = [-1, 1] as const;


/**
 * The pop-up card. Four rooms are built around one centre spine, a quarter turn apart.
 * The site has six sections, so the room that is about to turn into view is filled just before it moves.
 */
export function PopupCard({ onLeave, unfolded }: { onLeave?: () => void; unfolded?: boolean }) {
  const [holder, seen] = useSeen<HTMLDivElement>("0px 0px -30% 0px");
  const [opened, setOpened] = useState(false);
  const open = unfolded ?? opened;
  const [asList, setAsList] = useState(false);
  const [turn, setTurn] = useState(0);
  const [filled, setFilled] = useState([0, 1, 2, 5]);
  const drag = useRef<number | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    if (prefersStill()) setAsList(true);
  }, []);
  useEffect(() => {
    if (!seen || unfolded !== undefined) return;
    const timer = setTimeout(() => setOpened(true), 350);
    return () => clearTimeout(timer);
  }, [seen, unfolded]);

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
  const roomBeside = (way: 1 | -1) => (current + way + rooms.length) % rooms.length;
  const step = (way: 1 | -1) => show(roomBeside(way), way);

  function finishDrag(element: HTMLElement, clientX: number) {
    if (drag.current === null) return;
    const moved = clientX - drag.current;
    drag.current = null;
    delete element.dataset.dragging;
    element.style.removeProperty("--drag");
    if (Math.abs(moved) > 60) step(moved < 0 ? 1 : -1);
  }

  return (
    <div ref={holder} className={`popup ${open ? "is-open" : ""}`}>
      {asList ? (
        <div className="popup-list">
          {rooms.map((room) => (
            <nav key={room.name} aria-label={room.name}>
              <h3>{room.name}</h3>
              <p>{room.line}</p>
              {room.pages.map((page) => <Link key={page.href} href={page.href} onClick={onLeave}>{page.name}</Link>)}
            </nav>
          ))}
        </div>
      ) : (
        <div className="popup-view">
          <div
            className="popup-stage"
            onPointerDown={(event) => {
              dragged.current = false;
              if (!open || event.button !== 0) return;
              drag.current = event.clientX;
              setFilled((before) => before.map((value, i) =>
                i === (front + 1) % 4 ? roomBeside(1) : i === (front + 3) % 4 ? roomBeside(-1) : value));
            }}
            onPointerMove={(event) => {
              if (drag.current === null) return;
              const moved = event.clientX - drag.current;
              if (!dragged.current && Math.abs(moved) < 6) return;
              dragged.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.dataset.dragging = "";
              event.currentTarget.style.setProperty("--drag", `${Math.max(-80, Math.min(80, moved * DEGREES_PER_PIXEL))}deg`);
            }}
            onPointerUp={(event) => finishDrag(event.currentTarget, event.clientX)}
            onPointerCancel={(event) => finishDrag(event.currentTarget, drag.current ?? 0)}
            onClickCapture={(event) => { if (dragged.current) event.preventDefault(); }}
          >
            <div className="popup-card" style={{ "--turn": `${turn * -90}deg` } as CSSProperties}>
              {filled.map((roomIndex, quadrant) => {
                const room = rooms[roomIndex];
                const isFront = quadrant === front;
                return (
                  <div key={quadrant} className={`quad ${isFront ? "front" : ""}`} inert={!isFront} style={{ "--at": `${quadrant * 90}deg` } as CSSProperties}>
                    <div className="quad-floor" />
                    <div className="wall wall-left">
                      <PaperInk />
                      <h3><Word text={room.name.toLowerCase()} still /></h3>
                      <p>{room.line}</p>
                    </div>
                    <div className="wall wall-right">
                      <PaperInk />
                      <nav aria-label={room.name} className={room.pages.length > 6 ? "many" : ""}>
                        {room.pages.map((page) => (
                          <Link key={page.href} href={page.href} onClick={onLeave} draggable={false}>
                            {page.name}
                            <Arrow way={1} />
                          </Link>
                        ))}
                      </nav>
                    </div>
                    {quadrant === 0 && <div className="wall wall-cover"><PaperInk /><img src="/img/emblem.webp" alt="" /><Word text="step inside" still /><span className="seal" aria-hidden><i /><i /></span></div>}
                    <img className="stand stand-roofs" src="/img/roofs.webp" alt="" draggable={false} />
                    <img className={`stand stand-figure fig-${roomIndex}`} src={room.picture} alt="" draggable={false} />
                  </div>
                );
              })}
            </div>
          </div>
          {TURN_WAYS.map((way) => (
            <button key={way} type="button" className={`turn ${way === 1 ? "turn-next" : "turn-previous"}`} onClick={() => step(way)}>
              <span className="round"><Arrow way={way} /></span>
              <span>{rooms[roomBeside(way)].name}</span>
            </button>
          ))}
          <p className="turn-hint">Drag the card to turn it</p>
        </div>
      )}
      <div className="popup-controls">
        {!asList && (
          <>
            <div className="pills">
              {rooms.map((room, i) => (
                <button key={room.name} type="button" className="pill" aria-pressed={i === current} onClick={() => show(i)}>{room.name}</button>
              ))}
            </div>
          </>
        )}
        <button type="button" className="pill pill-list" onClick={() => setAsList(!asList)}>{asList ? "Show the pop-up card" : "Show as a list"}</button>
      </div>
    </div>
  );
}
