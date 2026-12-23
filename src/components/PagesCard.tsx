"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { rooms } from "@/content/site";
import { setWord } from "@/lib/word";
import { Box, Button, Text, Title } from "./design";
import { Menu } from "./Frame";
import { Stand } from "./Stand";
import { Wordmark } from "./Wordmark";

const u = (n: number) => `${n / 16}rem`;
const FLOWERS = ["#f0a93b", "#e0701f", "#a6133a"];

/**
 * The room card. Four rooms are built around one spine, a quarter turn apart, and seen without perspective,
 * which is how it is drawn in Figma. The site has six sections, so a room is filled just before it turns to the front.
 * Only the front room is coloured in. The others stay plain cream paper.
 */
export function RoomCard({ room, turn, filled, onLeave }: { room: number; turn: number; filled: number[]; onLeave?: () => void }) {
  const front = ((turn % 4) + 4) % 4;
  return (
    <>
    <div className="room-scene" aria-label={rooms[room].name}>
      <div className="room-card" style={{ "--turn": `${turn * 90}deg` } as CSSProperties}>
        {filled.map((index, quarter) => {
          const { name, line, wall, side, button, floor, pages } = rooms[index];
          const word = name.toLowerCase();
          const size = Math.min(143.8, 478 / (((setWord(word)?.width ?? 3000) + 40) / 1000));
          const top = 108 + (143.8 - size) * 0.25;
          const nine = pages.length > 6;
          const isFront = quarter === front;
          return (
            <div key={quarter} className={`room ${isFront ? "room-front" : ""}`} inert={!isFront} style={{ "--quarter": `${quarter * -90}deg` } as CSSProperties}>
              <div className="room-floor" style={{ background: floor }}>
                <div className="rangoli"><img src="/img/rosette-rani.webp" alt="" /><img src="/img/rosette-rani.webp" alt="" /></div>
                <i className="paper" />
              </div>
              <div className="room-wall room-left" style={{ background: wall[0], borderTopColor: wall[1] }}>
                <Title as="h3" text={word} at={[38.3, top]} size={size} color={wall[2]} />
                <Text at={[42, top + 27 + size, 500]} size={27} line={130} weight={500} color={wall[2]}>{line}</Text>
                <Paper from={20} />
              </div>
              <div className="room-wall room-right" style={{ background: side[0], borderTopColor: side[1] }}>
                <nav aria-label={name}>
                  {pages.map((page, i) => (
                    <Link key={page.href} href={page.href} onClick={onLeave} draggable={false} style={{
                      left: u(nine ? 23 + (i % 3) * 177 : 23 + (i % 2) * 262.4), top: u(18 + Math.floor(i / (nine ? 3 : 2)) * 102),
                      width: u(nine ? 165 : 251), fontSize: u(nine ? 20 : 25), background: button[0], color: button[1],
                    }}>{page.href === "/refunds" ? "Refunds" : page.name}</Link>
                  ))}
                </nav>
                <Paper from={330} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
    <div key={room} className="room-stand"><Stand name={rooms[room].stand} /></div>
    </>
  );
}

/** The plain cream side of a wall, with a row of pencilled arches at its outer end. */
function Paper({ from }: { from: number }) {
  return (
    <svg className="paper" viewBox="0 0 560 360" preserveAspectRatio="none" aria-hidden>
      <path d="M0 0H560V360H0Z" fill="#f4e2cb" stroke="#8a6f86" strokeOpacity=".6" strokeWidth="2" />
      {[0, 1, 2, 3, 4].map((n) => (
        <path key={n} d={`M${from + n * 44} 165v-140l17-22 17 22v140z`} fill="none" stroke="#8a6f86" strokeOpacity=".6" strokeWidth="2" />
      ))}
    </svg>
  );
}

/** Which room faces the front, and what the four quarters hold. */
export function useRooms() {
  const [turn, setTurn] = useState(0);
  const [filled, setFilled] = useState([0, 1, 2, 5]);
  const room = filled[((turn % 4) + 4) % 4];
  const show = (next: number, way?: 1 | -1) => {
    if (next === room) return;
    const to = turn + (way ?? (next > room ? 1 : -1));
    setFilled((before) => before.map((value, i) => (i === ((to % 4) + 4) % 4 ? next : value)));
    setTurn(to);
  };
  const step = (way: 1 | -1) => show((room + way + rooms.length) % rooms.length, way);
  return { room, turn, filled, show, step };
}

/** Drag or swipe sideways to turn the card. */
export function useSwipe(step: (way: 1 | -1) => void) {
  const from = useRef<number | null>(null);
  return {
    onPointerDown: (event: React.PointerEvent) => { from.current = event.clientX; },
    onPointerUp: (event: React.PointerEvent) => {
      if (from.current === null) return;
      const moved = event.clientX - from.current;
      from.current = null;
      if (Math.abs(moved) > 60) step(moved < 0 ? 1 : -1);
    },
  };
}

/** The full-screen card behind "All pages": a closed wedding card that opens on to the six rooms. */
export function PagesCard({ onLeave }: { onLeave: () => void }) {
  const [open, setOpen] = useState(false);
  const { room, turn, filled, show, step } = useRooms();
  const swipe = useSwipe(step);
  const stage = useRef<HTMLDivElement>(null);

  // The stage is a 1920 by 1080 frame. Shrink it when the window is wider and shorter than that.
  useEffect(() => {
    const fit = () => stage.current?.style.setProperty("--fit", String(Math.min(1, innerHeight / (innerWidth * 0.5625))));
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  return (
    <div className={`pages-card ${open ? "is-open" : ""}`} ref={stage}>
      <img className="pages-sky" src="/img/sky-card.webp" alt="" />
      <div className="at line-mandala" style={{ "--x": -993, "--y": -1100, "--w": 3905, "--h": 3905 } as CSSProperties} />
      <Menu onClose={onLeave} />
      <nav className="pages-list" aria-label="All pages">
        {rooms.map((item) => (
          <section key={item.name}>
            <Title as="h2" text={item.name.toLowerCase()} size={64} />
            {item.pages.map((page) => <Link key={page.href} href={page.href} onClick={onLeave}>{page.name}</Link>)}
          </section>
        ))}
      </nav>
      <div className="pages-stage">
        <div className="pages-rooms" {...swipe} inert={!open}>
          <div className="card-shadow" aria-hidden />
          <RoomCard room={room} turn={turn} filled={filled} onLeave={onLeave} />
          <Button at={[70, 646, 64, 64]} bg="#f0a93b" className="turn" onClick={() => step(-1)} label="Previous room"><Arrow back /></Button>
          <Button at={[1786, 646, 64, 64]} bg="#f0a93b" className="turn" onClick={() => step(1)} label="Next room"><Arrow /></Button>
          <Box at={[0, 1004, 1920, 60]} className="room-pills">
            {rooms.map((item, i) => (
              <Button key={item.name} size={19} bg={i === room ? "#f0a93b" : "#2a1650"} color={i === room ? "#5d1004" : "#fbe8cf"} line={i === room ? "#f0a93b" : "#fbe8cf"} pressed={i === room} onClick={() => show(i)}>{item.name}</Button>
            ))}
          </Box>
        </div>
        <div className="cover" inert={open}>
          <Title as="h2" text="come on in" at={[769, 170]} size={80} />
          <Text at={[460, 977, 1000]} size={27} align="center" color="#fbe8cf">Every page of the wedding, inside one card.</Text>
          <Flap side="left" />
          <Flap side="right" />
          <Box at={[735, 474, 450, 151]} className="cover-mark"><Wordmark /></Box>
          <button type="button" className="cover-open" onClick={() => setOpen(true)} autoFocus>Open</button>
        </div>
      </div>
    </div>
  );
}

function Arrow({ back = false }: { back?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden><path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} /></svg>;
}

/** One half of the closed card, with its marigold string and elephant. */
function Flap({ side }: { side: "left" | "right" }) {
  return (
    <div className={`flap flap-${side}`}>
      <svg viewBox="0 0 330 690" aria-hidden>
        <path d="M330 0L0 150V690H330Z" fill="#fbe8cf" />
        <path d="M28 640H330" stroke="#a6133a" strokeWidth="4" />
        <path d="M28 652H330" stroke="#f0a93b" strokeWidth="2" />
        {Array.from({ length: 17 }, (_, n) => {
          const t = n / 16;
          const x = 330 - 330 * t;
          const y = 150 * t + 46 * Math.sin(Math.PI * t) + 6;
          return <g key={n}><circle cx={x} cy={y} r="17" fill={FLOWERS[n % 3]} /><circle cx={x} cy={y} r="7" fill="#fbe8cf" fillOpacity=".5" /></g>;
        })}
      </svg>
      <img src="/img/elephant.webp" alt="" />
    </div>
  );
}
