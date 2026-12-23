"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { setWord } from "@/lib/word";
import { Box, Button, OUTLINE, Picture, Text, Title, place } from "./design";
import { useTell } from "./Shell";

type Look = "Shades" | "Safa" | "Garland" | "Umbrella";
type Spot = { x: number; y: number; w: number; h: number };

const W = 950, H = 860;
/** The picture is drawn at twice its designed size so that it stays sharp. */
const SCALE = 2;
const LOOKS: { name: Look; src: string; icon: [number, number, number, number]; at: [number, number]; start: Spot }[] = [
  { name: "Shades", src: "/img/look-shades.svg", at: [36, 100], icon: [32.5, 64, 150, 42], start: { x: 400, y: 260, w: 150, h: 42 } },
  { name: "Safa", src: "/img/look-safa.svg", at: [266, 100], icon: [42.5, 35, 130, 100], start: { x: 385, y: 110, w: 182, h: 140 } },
  { name: "Garland", src: "/img/look-garland.svg", at: [36, 330], icon: [32.5, 35, 150, 100], start: { x: 385, y: 380, w: 210, h: 140 } },
  { name: "Umbrella", src: "/img/umbrella-open.webp", at: [266, 330], icon: [47.2, 14, 120.7, 140], start: { x: 610, y: 70, w: 276, h: 320 } },
];
const BACKDROPS = [["Sunset", "#a6133a"], ["Indigo", "#302849"], ["Marigold", "#f0a93b"], ["Pink", "#c06a8f"]];
/** What the strip shows until someone takes a photo, as in the design. */
const SAMPLE = ["/img/dance.webp", "/img/music.webp", "/img/art.webp"];
const DATE = "30.01.27";

const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = reject;
  image.src = src;
});

function cover(pen: CanvasRenderingContext2D, image: CanvasImageSource, w: number, h: number, box: Spot, mirror = false) {
  const scale = Math.max(box.w / w, box.h / h);
  pen.save();
  pen.beginPath();
  pen.rect(box.x, box.y, box.w, box.h);
  pen.clip();
  pen.translate(box.x + box.w / 2, box.y + box.h / 2);
  if (mirror) pen.scale(-1, 1);
  pen.drawImage(image, (-w * scale) / 2, (-h * scale) / 2, w * scale, h * scale);
  pen.restore();
}

/** The photo booth. Everything is drawn on this device; no photo leaves it. */
export function Booth() {
  const tell = useTell();
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const art = useRef<Record<string, HTMLImageElement>>({});
  const photo = useRef<HTMLImageElement | null>(null);
  const spots = useRef(Object.fromEntries(LOOKS.map((look) => [look.name, { ...look.start }])) as Record<Look, Spot>);
  const held = useRef<{ look: Look; dx: number; dy: number } | null>(null);
  const [looks, setLooks] = useState<Look[]>(["Shades"]);
  const [backdrop, setBackdrop] = useState(BACKDROPS[0][0]);
  const [camera, setCamera] = useState<"" | "user" | "environment">("");
  const [shots, setShots] = useState<string[]>([]);
  const [flash, setFlash] = useState(0);

  const draw = useCallback(() => {
    const pen = canvas.current?.getContext("2d");
    if (!pen) return;
    const whole = { x: 0, y: 0, w: W, h: H };
    pen.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    pen.fillStyle = "#f0c987";
    pen.fillRect(0, 0, W, H);
    const { sky, dancer } = art.current;
    const live = video.current;
    if (camera && live?.videoWidth) cover(pen, live, live.videoWidth, live.videoHeight, whole, camera === "user");
    else if (photo.current) cover(pen, photo.current, photo.current.naturalWidth, photo.current.naturalHeight, whole);
    else {
      if (sky) cover(pen, sky, sky.naturalWidth, sky.naturalHeight, whole);
      if (backdrop !== BACKDROPS[0][0]) {
        pen.fillStyle = BACKDROPS.find(([name]) => name === backdrop)![1];
        pen.globalAlpha = 0.86;
        pen.fillRect(0, 0, W, H);
        pen.globalAlpha = 1;
      }
      if (dancer) {
        const scale = Math.min(820 / dancer.naturalWidth, 820 / dancer.naturalHeight);
        const [w, h] = [dancer.naturalWidth * scale, dancer.naturalHeight * scale];
        pen.drawImage(dancer, 130 + (820 - w) / 2, 90 + (820 - h) / 2, w, h);
      }
    }
    for (const { name } of LOOKS) {
      const { x, y, w, h } = spots.current[name];
      if (looks.includes(name) && art.current[name]) pen.drawImage(art.current[name], x, y, w, h);
    }
  }, [backdrop, camera, looks]);

  // The pictures load once; the newest draw function is used when each arrives.
  const redraw = useRef(draw);
  useEffect(() => {
    redraw.current = draw;
    draw();
    if (!camera) return;
    let frame = requestAnimationFrame(function tick() { draw(); frame = requestAnimationFrame(tick); });
    return () => cancelAnimationFrame(frame);
  }, [draw, camera]);

  useEffect(() => {
    const files = { sky: "/img/home-sky.webp", dancer: "/img/dancer.webp", ...Object.fromEntries(LOOKS.map((look) => [look.name, look.src])) };
    for (const [name, src] of Object.entries(files)) {
      loadImage(src).then((image) => { art.current[name] = image; redraw.current(); }).catch(() => {});
    }
    return () => stream.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const startCamera = async () => {
    const facing = camera === "user" ? "environment" : "user";
    try {
      stream.current?.getTracks().forEach((track) => track.stop());
      stream.current = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: 1920, height: 1440 } });
      if (!video.current) return;
      video.current.srcObject = stream.current;
      await video.current.play();
      photo.current = null;
      setCamera(facing);
    } catch {
      setCamera("");
      tell("No camera here, or it was not allowed. You can upload a photo instead.");
    }
  };

  const upload = async (file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      photo.current = await loadImage(url);
      stream.current?.getTracks().forEach((track) => track.stop());
      setCamera("");
      draw();
    } catch {
      tell("That file would not open as a photo. Try a JPG or PNG.");
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const shoot = () => {
    if (!canvas.current) return;
    draw();
    setShots([...(shots.length >= 3 ? [] : shots), canvas.current.toDataURL("image/jpeg", 0.92)]);
    setFlash(flash + 1);
  };

  const saveStrip = async () => {
    const sheet = document.createElement("canvas");
    const by = 3;
    sheet.width = 517 * by;
    sheet.height = 464 * by;
    const pen = sheet.getContext("2d");
    if (!pen) return;
    pen.scale(by, by);
    pen.fillStyle = "#fff3dc";
    pen.fillRect(0, 0, 517, 464);
    const images = await Promise.all(SAMPLE.map((sample, i) => loadImage(shots[i] ?? sample)));
    images.forEach((image, i) => cover(pen, image, image.naturalWidth, image.naturalHeight, { x: [24, 183, 342][i], y: 24, w: 151, h: 290 }));
    pen.fillStyle = "#a6133a";
    pen.font = "700 28px 'DM Sans', sans-serif";
    pen.textAlign = "right";
    pen.fillText(DATE, 490, 391);
    pen.fillStyle = "#5d1004";
    pen.translate(24, 345.6 + 0.42 * 58);
    pen.scale(0.058, 0.058);
    for (const letter of setWord("odyssey")!.letters) {
      pen.save();
      pen.translate(letter.x, 0);
      pen.fill(new Path2D(letter.d), "evenodd");
      pen.restore();
    }
    const link = document.createElement("a");
    link.href = sheet.toDataURL("image/jpeg", 0.92);
    link.download = "odyssey-strip.jpg";
    link.click();
  };

  const spotAt = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: ((event.clientX - box.left) / box.width) * W, y: ((event.clientY - box.top) / box.height) * H };
  };
  const lookAt = ({ x, y }: { x: number; y: number }) => [...LOOKS].reverse().find(({ name }) => {
    const spot = spots.current[name];
    return looks.includes(name) && x > spot.x - 20 && x < spot.x + spot.w + 20 && y > spot.y - 20 && y < spot.y + spot.h + 20;
  })?.name;

  return (
    <>
      <Box as="section" label="Camera" at={[163, 570, 1050, 1130]} bg="#5d1004" round={40}>
        <Box at={[50, 50, 950, 860]} bg="#f0c987" round={24} className="booth-view clip keep">
          <canvas
            ref={canvas} width={W * SCALE} height={H * SCALE} role="img" aria-label="Photo preview. Drag a look to move it."
            onPointerDown={(event) => {
              const point = spotAt(event);
              const look = lookAt(point);
              if (!look) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              held.current = { look, dx: spots.current[look].x - point.x, dy: spots.current[look].y - point.y };
            }}
            onPointerMove={(event) => {
              const point = spotAt(event);
              if (!held.current) { event.currentTarget.style.cursor = lookAt(point) ? "grab" : ""; return; }
              Object.assign(spots.current[held.current.look], { x: point.x + held.current.dx, y: point.y + held.current.dy });
              draw();
            }}
            onPointerUp={() => { held.current = null; }}
            onPointerCancel={() => { held.current = null; }}
          />
          <svg className="at" style={place([30, 30, 890, 800])} viewBox="0 0 890 800" fill="none" stroke="#fbe8cf" strokeWidth="8" overflow="visible" pointerEvents="none" aria-hidden>
            <path d="M0 90V0H90M800 0H890V90M890 710V800H800M90 800H0V710" />
          </svg>
          {flash > 0 && <span key={flash} className="booth-flash" />}
          <video ref={video} playsInline muted hidden />
        </Box>
        <Button at={[50, 982, 211, 73]} {...OUTLINE} onClick={startCamera}>Flip camera</Button>
        <button type="button" className="at shutter" style={place([465, 955, 120, 120])} onClick={shoot} aria-label="Take the photo" />
        <label className="at button file" style={place([748, 982, 252, 73], { "--size": 24, color: "#fbe8cf", fontWeight: 700, borderWidth: ".125rem" })}>
          Upload a photo<input type="file" accept="image/*" className="sr" onChange={(event) => upload(event.target.files?.[0])} />
        </label>
      </Box>
      <Box as="section" at={[1240, 570, 517, 640]} bg="#fbe8cf" round={32}>
        <Text as="h2" at={[36, 32]} size={40} weight={800} track={-2} color="#5d1004" className="nowrap">Pick your look</Text>
        {LOOKS.map((look) => (
          <button
            key={look.name} type="button" className="at look" style={place([...look.at, 215, 210])} aria-pressed={looks.includes(look.name)}
            onClick={() => setLooks(looks.includes(look.name) ? looks.filter((item) => item !== look.name) : [...looks, look.name])}
          >
            <Picture at={look.icon} src={look.src} />
            <Text as="span" at={[0, 165, 215]} size={24} weight={700} align="center" color="#5d1004">{look.name}</Text>
          </button>
        ))}
        <div role="group" aria-label="Backdrop">
          <Text at={[36, 572]} size={24} weight={700} color="#5d1004">Backdrop</Text>
          {BACKDROPS.map(([name, color], i) => (
            <button key={name} type="button" className="at swatch" style={place([170 + i * 60, 566, 44, 44], { background: color })} aria-label={name} aria-pressed={backdrop === name} onClick={() => setBackdrop(name)} />
          ))}
        </div>
      </Box>
      <Box as="section" label="Your photo strip" at={[1240, 1236, 517, 464]} bg="#fff3dc" round={8} className="keep">
        {SAMPLE.map((sample, i) => <Picture key={sample} at={[[24, 183, 342][i], 24, 151, 290]} src={shots[i] ?? sample} className="cover-fit round-4" />)}
        <Title as="span" text="odyssey" at={[24, 345.6]} size={58} color="#5d1004" />
        <Text at={[330, 362, 160]} size={28} weight={700} align="right" color="#a6133a">{DATE}</Text>
      </Box>
      <Button at={[163, 1740, 265, 81]} size={28} bg="#f0a93b" onClick={saveStrip}>Save the strip</Button>
      <Button at={[450, 1740, 401, 85]} size={28} {...OUTLINE} href="/guestbook">Add it to the guestbook</Button>
    </>
  );
}
