"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { setWord } from "@/lib/word";

type Look = "Shades" | "Safa" | "Mirrors" | "Umbrella";
type Spot = { x: number; y: number; size: number };

const W = 1200, H = 1040;
const LOOKS: Look[] = ["Shades", "Safa", "Mirrors", "Umbrella"];
const SKY = "sky";
const BACKDROPS = [["Sunset sky", SKY], ["Rani", "#a6133a"], ["Indigo", "#302849"], ["Marigold", "#f0a93b"], ["Pink", "#c56a90"]];
// Where each look sits on the dancer. Visitors can drag them anywhere.
const START: Record<Look, Spot> = { Shades: { x: 545, y: 232, size: 150 }, Safa: { x: 580, y: 150, size: 220 }, Mirrors: { x: 620, y: 470, size: 230 }, Umbrella: { x: 880, y: 250, size: 400 } };

function drawLook(pen: CanvasRenderingContext2D, look: Look, { x, y, size }: Spot, umbrella: HTMLImageElement | null) {
  pen.save();
  pen.translate(x, y);
  const unit = size / 100;
  pen.scale(unit, unit);
  if (look === "Shades") {
    pen.fillStyle = "#111";
    for (const [a, b, w, h] of [[-50, -10, 100, 7], [-44, -10, 38, 14], [6, -10, 38, 14], [-37, 4, 25, 6], [13, 4, 25, 6]]) pen.fillRect(a, b, w, h);
    pen.fillStyle = "#fbe8cf";
    pen.fillRect(-36, -6, 12, 6);
    pen.fillRect(14, -6, 12, 6);
  } else if (look === "Safa") {
    pen.fillStyle = "#a6133a";
    pen.beginPath();
    pen.moveTo(-46, 32);
    pen.bezierCurveTo(-52, -20, -24, -36, 4, -36);
    pen.bezierCurveTo(36, -36, 54, -8, 45, 30);
    pen.closePath();
    pen.fill();
    pen.strokeStyle = "#f0a93b";
    pen.lineWidth = 5;
    pen.lineCap = "round";
    for (const lift of [-22, -6, 11, 27]) { pen.beginPath(); pen.moveTo(-43, lift + 8); pen.quadraticCurveTo(0, lift - 28, 41, lift - 2); pen.stroke(); }
    pen.fillStyle = "#fbe8cf";
    pen.beginPath(); pen.arc(2, -10, 7, 0, 7); pen.fill();
  } else if (look === "Mirrors") {
    // Silk cord strung with mirrors, a bead between each pair and a tassel at the bottom.
    const at = (i: number) => { const angle = Math.PI * (1.03 - (i / 16) * 1.06); return [Math.cos(angle) * 46, Math.sin(angle) * 62 - 24] as const; };
    const dot = (x: number, y: number, r: number, colour: string) => { pen.fillStyle = colour; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); };
    pen.fillStyle = "#a6133a";
    pen.beginPath(); pen.moveTo(-5, 44); pen.lineTo(5, 44); pen.lineTo(10, 70); pen.lineTo(5, 67); pen.lineTo(0, 71); pen.lineTo(-5, 67); pen.lineTo(-10, 70); pen.closePath(); pen.fill();
    pen.strokeStyle = "#a6133a";
    pen.lineWidth = 3;
    pen.beginPath();
    for (let i = 0; i <= 16; i++) pen.lineTo(...at(i));
    pen.stroke();
    for (let i = 0; i <= 16; i++) {
      const [px, py] = at(i);
      if (i % 2) { dot(px, py, 4, "#a6133a"); continue; }
      dot(px, py, 8.5, "#a8560d"); dot(px, py, 7.4, "#f0a93b"); dot(px, py, 5, "#dcebf0");
      pen.strokeStyle = "#fff"; pen.lineWidth = 1.6;
      pen.beginPath(); pen.moveTo(px - 2.6, py + 1.4); pen.lineTo(px + 1.4, py - 2.6); pen.stroke();
    }
  } else if (umbrella) {
    pen.drawImage(umbrella, -50, -50, 100, (100 * umbrella.naturalHeight) / umbrella.naturalWidth);
  }
  pen.restore();
}

function drawWord(pen: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, colour: string) {
  const set = setWord(text);
  if (!set) return;
  pen.save();
  pen.translate(x, y);
  pen.scale(size / 1000, size / 1000);
  pen.fillStyle = colour;
  for (const letter of set.letters) {
    pen.save();
    pen.translate(letter.x, 0);
    pen.fill(new Path2D(letter.d), "evenodd");
    pen.restore();
  }
  pen.restore();
}

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

/** The photo booth. Everything is drawn on this device; no photo leaves it. */
export function Booth() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const art = useRef<{ dancer: HTMLImageElement; umbrella: HTMLImageElement; sky: HTMLImageElement } | null>(null);
  const photo = useRef<HTMLImageElement | null>(null);
  const spots = useRef<Record<Look, Spot>>(structuredClone(START));
  const held = useRef<{ look: Look; dx: number; dy: number } | null>(null);
  const [looks, setLooks] = useState<Look[]>(["Shades"]);
  const [backdrop, setBackdrop] = useState(BACKDROPS[0][1]);
  const [camera, setCamera] = useState<"" | "user" | "environment">("");
  const [shots, setShots] = useState<string[]>([]);
  const [strip, setStrip] = useState("");
  const [note, setNote] = useState("");
  const [flash, setFlash] = useState(0);

  const draw = useCallback(() => {
    const pen = canvas.current?.getContext("2d");
    if (!pen) return;
    pen.fillStyle = backdrop === SKY ? "#b8505a" : backdrop;
    pen.fillRect(0, 0, W, H);
    const cover = (source: CanvasImageSource, w: number, h: number, mirror = false) => {
      const scale = Math.max(W / w, H / h);
      pen.save();
      if (mirror) { pen.translate(W, 0); pen.scale(-1, 1); }
      pen.drawImage(source, (W - w * scale) / 2, (H - h * scale) / 2, w * scale, h * scale);
      pen.restore();
    };
    const live = video.current;
    if (camera && live?.videoWidth) cover(live, live.videoWidth, live.videoHeight, camera === "user");
    else if (photo.current) cover(photo.current, photo.current.naturalWidth, photo.current.naturalHeight);
    else {
      pen.fillStyle = "rgb(255 240 215 / .14)";
      if (backdrop === SKY) { if (art.current) cover(art.current.sky, art.current.sky.naturalWidth, art.current.sky.naturalHeight); }
      else for (const r of [470, 360, 250]) { pen.beginPath(); pen.arc(W / 2, H / 2, r, 0, 7); pen.fill(); }
      if (art.current) pen.drawImage(art.current.dancer, 145, 96, 930, 930 * (1475 / 1500));
    }
    for (const look of LOOKS) if (looks.includes(look)) drawLook(pen, look, spots.current[look], art.current?.umbrella ?? null);
  }, [backdrop, camera, looks]);

  useEffect(() => {
    let gone = false;
    Promise.all([loadImage("/img/dancer.webp"), loadImage("/img/umbrella.webp"), loadImage("/img/sky.webp")]).then(([dancer, umbrella, sky]) => {
      if (gone) return;
      art.current = { dancer, umbrella, sky };
      draw();
    }).catch(() => {});
    return () => { gone = true; };
    // The art loads once; later changes redraw through the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    draw();
    if (!camera) return;
    let frame = requestAnimationFrame(function tick() { draw(); frame = requestAnimationFrame(tick); });
    return () => cancelAnimationFrame(frame);
  }, [draw, camera]);

  useEffect(() => () => stream.current?.getTracks().forEach((track) => track.stop()), []);

  const startCamera = async () => {
    const facing = camera === "user" ? "environment" : "user";
    try {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: 1280, height: 960 } });
      if (!video.current) return;
      video.current.srcObject = stream.current;
      await video.current.play();
      photo.current = null;
      setCamera(facing);
      setNote("");
    } catch {
      setCamera("");
      setNote("No camera here, or it was not allowed. You can upload a photo instead.");
    }
  };

  const upload = async (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      photo.current = await loadImage(url);
      stream.current?.getTracks().forEach((track) => track.stop());
      setCamera("");
      setNote("");
      draw();
    } catch {
      setNote("That file would not open as a photo. Try a JPG or PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const makeStrip = async (all: string[]) => {
    const sheet = document.createElement("canvas");
    sheet.width = 1560;
    sheet.height = 640;
    const pen = sheet.getContext("2d");
    if (!pen) return;
    pen.fillStyle = "#fff3dc";
    pen.fillRect(0, 0, 1560, 640);
    const images = await Promise.all(all.map(loadImage));
    for (let i = 0; i < 3; i++) {
      pen.fillStyle = "#f0d9b5";
      pen.fillRect(40 + i * 500, 40, 480, 416);
      if (images[i]) pen.drawImage(images[i], 40 + i * 500, 40, 480, 416);
    }
    drawWord(pen, "odyssey", 40, 520, 104, "#5d1004");
    pen.fillStyle = "#a6133a";
    pen.font = "700 40px 'DM Sans', sans-serif";
    pen.textAlign = "right";
    pen.fillText("Odyssey’27", 1520, 576);
    setStrip(sheet.toDataURL("image/jpeg", 0.92));
  };

  const shoot = () => {
    if (!canvas.current) return;
    draw();
    const next = [...(shots.length >= 3 ? [] : shots), canvas.current.toDataURL("image/jpeg", 0.92)];
    setShots(next);
    setFlash(flash + 1);
    void makeStrip(next);
  };

  const at = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * W, y: ((event.clientY - box.top) / box.height) * H };
  };

  return (
    <div className="wrap booth">
      <div className="card maroon booth-main">
        <div className="booth-view">
          <canvas
            ref={canvas} width={W} height={H} role="img" aria-label="Photo preview. Drag a look to move it."
            onPointerDown={(event) => {
              const { x, y } = at(event);
              const look = [...looks].reverse().find((item) => Math.hypot(spots.current[item].x - x, spots.current[item].y - y) < spots.current[item].size * 0.6);
              if (!look) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              held.current = { look, dx: spots.current[look].x - x, dy: spots.current[look].y - y };
            }}
            onPointerMove={(event) => {
              if (!held.current) return;
              const { x, y } = at(event);
              Object.assign(spots.current[held.current.look], { x: x + held.current.dx, y: y + held.current.dy });
              draw();
            }}
            onPointerUp={() => { held.current = null; }}
            onPointerCancel={() => { held.current = null; }}
          />
          {flash > 0 && <span key={flash} className="booth-flash" />}
          <video ref={video} playsInline muted hidden />
        </div>
        <div className="booth-bar">
          <button type="button" className="btn btn-line btn-small" onClick={startCamera}>{camera ? "Flip camera" : "Use my camera"}</button>
          <button type="button" className="shutter" onClick={shoot} aria-label="Take the photo" />
          <label className="btn btn-line btn-small">Upload a photo<input type="file" accept="image/*" className="sr" onChange={(event) => upload(event.target.files?.[0])} /></label>
        </div>
        {note && <p role="status">{note}</p>}
      </div>
      <div className="stack booth-side">
        <section className="card cream">
          <h2 className="mid">Pick your look</h2>
          <div className="looks">
            {LOOKS.map((look) => (
              <button
                key={look} type="button" aria-pressed={looks.includes(look)}
                onClick={() => setLooks(looks.includes(look) ? looks.filter((item) => item !== look) : [...looks, look])}
              >
                <LookIcon look={look} />{look}
              </button>
            ))}
          </div>
          <div className="backdrops" role="group" aria-label="Backdrop"><strong>Backdrop</strong>
            {BACKDROPS.map(([name, colour]) => <button key={name} type="button" aria-label={name} aria-pressed={backdrop === colour} style={{ background: colour === SKY ? "url(/img/sky.webp) 50% 70% / cover" : colour }} onClick={() => setBackdrop(colour)} />)}
          </div>
          <label className="booth-size">Size of the looks
            <input type="range" min="50" max="200" defaultValue="100" onChange={(event) => {
              for (const look of LOOKS) spots.current[look].size = START[look].size * (Number(event.target.value) / 100);
              draw();
            }} />
          </label>
        </section>
        <section className="booth-strip">
          {strip ? <img src={strip} alt={`Your strip, ${shots.length} of 3 photos`} /> : <p>Take three photos to fill the strip.</p>}
        </section>
        <div className="btns">
          {strip ? <a className="btn btn-gold" href={strip} download="odyssey-strip.jpg">Save the strip</a> : <button type="button" className="btn btn-gold" onClick={shoot}>Take the first photo</button>}
          <Link className="btn btn-line" href="/guestbook">Write in the guestbook</Link>
        </div>
        <p>Your photo stays on this device. Nothing is uploaded.</p>
      </div>
    </div>
  );
}

function LookIcon({ look }: { look: Look }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const pen = canvas.current?.getContext("2d");
    if (!pen || look === "Umbrella") return;
    pen.clearRect(0, 0, 240, 180);
    drawLook(pen, look, { x: 120, y: look === "Mirrors" ? 66 : 92, size: look === "Shades" ? 190 : 150 }, null);
  }, [look]);
  return look === "Umbrella" ? <img src="/img/umbrella.webp" alt="" /> : <canvas ref={canvas} width={240} height={180} aria-hidden />;
}
