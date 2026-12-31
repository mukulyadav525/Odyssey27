"use client";

import { useEffect, useRef, useState } from "react";
import { venue } from "@/content/fest";
import { useScrollProgress } from "@/lib/hooks";
import styles from "./page.module.css";

const FRAME_COUNT = 336;
const FRAMES_PER_SHEET = 6;
const SHEET_COUNT = Math.ceil(FRAME_COUNT / FRAMES_PER_SHEET);
const mediaPath = "/vid/baraat-walk";
const portraitMedia = "(max-aspect-ratio: 4/5)";
const landscape = { width: 1600, height: 900, columns: 2, folder: "landscape-hd" };
const portrait = { width: 900, height: 1600, columns: 3, folder: "portrait-hd" };

function frameSheet(frame: number) {
  return Math.floor(frame / FRAMES_PER_SHEET);
}

function makeFrameLoader(canvas: HTMLCanvasElement, format: typeof landscape, onDraw: (frame: number) => void) {
  canvas.width = format.width;
  canvas.height = format.height;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return;
  const images = new Map<number, HTMLImageElement>();
  const pending = new Map<number, HTMLImageElement>();
  const failedUntil = new Map<number, number>();
  let target = 0;
  let shown = -1;
  let direction = 1;
  let active = true;
  let visible = true;

  function draw() {
    let next = -1;
    for (const sheet of images.keys()) {
      const first = sheet * FRAMES_PER_SHEET;
      const last = Math.min(first + FRAMES_PER_SHEET, FRAME_COUNT) - 1;
      const nearest = Math.max(first, Math.min(target, last));
      if (next === -1 || Math.abs(nearest - target) < Math.abs(next - target)) next = nearest;
    }
    if (next < 0 || next === shown || (shown >= 0 && Math.abs(shown - target) < Math.abs(next - target))) return;
    const image = images.get(frameSheet(next));
    if (!image) return;

    const tile = next % FRAMES_PER_SHEET;
    context?.drawImage(image, tile % format.columns * format.width, Math.floor(tile / format.columns) * format.height,
      format.width, format.height, 0, 0, format.width, format.height);
    shown = next;
    canvas.dataset.frame = String(next);
    onDraw(next);
  }

  function fill() {
    if (!active || !visible) return;
    const center = frameSheet(target);
    for (const sheet of images.keys()) if (Math.abs(sheet - center) > 1) images.delete(sheet);
    const wanted = [center, center + direction, center - direction];

    for (const sheet of wanted) {
      if (pending.size >= 2) break;
      if (sheet < 0 || sheet >= SHEET_COUNT || images.has(sheet) || pending.has(sheet) || (failedUntil.get(sheet) ?? 0) > Date.now()) continue;
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = sheet === center ? "high" : "auto";
      pending.set(sheet, image);
      image.src = `${mediaPath}/${format.folder}/sheet-${String(sheet).padStart(2, "0")}.webp`;
      void image.decode().then(() => {
        if (active && Math.abs(sheet - frameSheet(target)) <= 1) images.set(sheet, image);
      }).catch(() => {
        if (active) failedUntil.set(sheet, Date.now() + 2500);
      }).finally(() => {
        if (!active) return;
        pending.delete(sheet);
        draw();
        fill();
      });
    }
  }

  return {
    seek(frame: number, inRange: boolean) {
      if (frame !== target) direction = frame > target ? 1 : -1;
      target = frame;
      visible = inRange;
      if (!visible) return;
      draw();
      fill();
    },
    dispose() {
      active = false;
      for (const image of pending.values()) image.removeAttribute("src");
      images.clear();
      pending.clear();
    },
  };
}

export function BaraatSequence() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [stopIndex, setStopIndex] = useState(0);
  const activeStop = useRef(0);
  const stop = venue[stopIndex];
  const loader = useRef<ReturnType<typeof makeFrameLoader>>(undefined);
  const sequence = useScrollProgress<HTMLElement>((progress, section) => {
    const bounds = section.getBoundingClientRect();
    const inRange = bounds.top < innerHeight + 320 && bounds.bottom > -320;
    if (!inRange) return loader.current?.seek(Math.round(progress * (FRAME_COUNT - 1)), false);

    section.style.setProperty("--enter-edge", `${12 * Math.max(0, 1 - progress * 16)}%`);
    section.style.setProperty("--exit-edge", `${17 * Math.max(0, (progress - .91) / .09)}%`);
    loader.current?.seek(Math.round(progress * (FRAME_COUNT - 1)), true);
  });

  useEffect(() => {
    const screen = canvas.current;
    const section = sequence.current;
    if (!screen || !section) return;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const portraitScreen = matchMedia(portraitMedia);

    function refreshFormat() {
      if (!screen || !section) return;
      loader.current?.dispose();
      loader.current = undefined;
      screen.removeAttribute("data-frame");
      section.removeAttribute("data-active");
      if (reducedMotion.matches) return;
      const motion = makeFrameLoader(screen, portraitScreen.matches ? portrait : landscape, (frame) => {
        const index = Math.min(venue.length - 1, Math.floor(frame * venue.length / FRAME_COUNT));
        if (index === activeStop.current) return;
        activeStop.current = index;
        setStopIndex(index);
      });
      if (!motion) return;
      loader.current = motion;
      section.dataset.active = "";
      const bounds = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(-bounds.top / Math.max(1, bounds.height - innerHeight), 1));
      motion.seek(Math.round(progress * (FRAME_COUNT - 1)), bounds.top < innerHeight + 320 && bounds.bottom > -320);
    }

    refreshFormat();
    portraitScreen.addEventListener("change", refreshFormat);
    reducedMotion.addEventListener("change", refreshFormat);
    return () => {
      loader.current?.dispose();
      loader.current = undefined;
      screen.removeAttribute("data-frame");
      section.removeAttribute("data-active");
      portraitScreen.removeEventListener("change", refreshFormat);
      reducedMotion.removeEventListener("change", refreshFormat);
    };
  }, [sequence]);

  return (
    <section className={styles.sequence} ref={sequence} aria-label="The baraat procession">
      <div className={styles.stage}>
        <div className={styles.art}>
          <picture>
            <source media={portraitMedia} srcSet={`${mediaPath}/${portrait.folder}/poster.webp`} />
            <img className={styles.frame} src={`${mediaPath}/${landscape.folder}/poster.webp`} width={landscape.width} height={landscape.height}
              alt="An illustrated baraat follows a carpet lined with lamps, flowers and arched campus landmarks." />
          </picture>
          <canvas className={styles.frame} ref={canvas} width={landscape.width} height={landscape.height} aria-hidden="true" />
        </div>
        <div className={styles.caption} key={stop.name}>
          <h3>{stop.name}</h3>
          <p>{stop.text}</p>
        </div>
      </div>
      <ol className={`wrap ${styles.staticStops}`}>
        {venue.map((item) => <li key={item.name}><strong>{item.name}</strong><p>{item.text}</p></li>)}
      </ol>
    </section>
  );
}
