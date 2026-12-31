"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import styles from "./FilmControls.module.css";

const icons = {
  replay: <path d="M4 10a8 8 0 1 1 1 8M4 4v6h6" />,
  sound: <path d="M3 9h4l5-4v14l-5-4H3Zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10" />,
  mute: <path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5" />,
  expand: <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />,
  shrink: <path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4" />,
};

function Icon({ name }: { name: keyof typeof icons }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

function PlaybackIcon({ paused }: { paused: boolean }) {
  return <svg className={styles.playbackIcon} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path d={paused ? "M7 5L19 11.9L19 12L7 12Z" : "M7 5L10 5L10 19L7 19Z"} />
    <path d={paused ? "M7 12L19 12L19 12.1L7 19Z" : "M14 5L17 5L17 19L14 19Z"} />
  </svg>;
}

function clock(seconds: number) {
  const wholeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor(wholeSeconds / 60) % 60;
  const remainder = String(wholeSeconds % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${remainder}` : `${minutes}:${remainder}`;
}

function readPlayback(video: HTMLVideoElement) {
  const duration = Number.isFinite(video.duration) ? video.duration : 0;
  const buffered = video.buffered;
  let bufferedUntil = video.currentTime;
  for (let index = 0; index < buffered.length; index++) {
    if (buffered.start(index) <= video.currentTime && buffered.end(index) > video.currentTime) {
      bufferedUntil = buffered.end(index);
      break;
    }
  }
  return { time: video.currentTime, duration, bufferedUntil, paused: video.paused, ended: video.ended, silent: video.muted || !video.volume, volume: video.volume };
}

export function FilmControls({ video, stage }: {
  video: RefObject<HTMLVideoElement | null>;
  stage: RefObject<HTMLDivElement | null>;
}) {
  const playButton = useRef<HTMLButtonElement>(null);
  const [playback, setPlayback] = useState({ time: 0, duration: 0, bufferedUntil: 0, paused: true, ended: false, silent: false, volume: 1 });
  const [fullscreen, setFullscreen] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);

  useEffect(() => {
    const element = video.current;
    const frame = stage.current;
    if (!element || !frame) return;
    const sync = () => setPlayback(readPlayback(element));
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === frame);
    const syncExpanded = () => {
      const expanded = frame.matches(":popover-open");
      if (!expanded) frame.removeAttribute("popover");
      setFullscreen(expanded);
    };
    const events = ["durationchange", "loadedmetadata", "timeupdate", "play", "pause", "ended", "volumechange", "progress", "seeked", "emptied"];
    for (const event of events) element.addEventListener(event, sync);
    document.addEventListener("fullscreenchange", syncFullscreen);
    frame.addEventListener("toggle", syncExpanded);
    sync();
    playButton.current?.focus({ preventScroll: true });
    return () => {
      for (const event of events) element.removeEventListener(event, sync);
      document.removeEventListener("fullscreenchange", syncFullscreen);
      frame.removeEventListener("toggle", syncExpanded);
    };
  }, [stage, video]);

  function seek(seconds: number) {
    const element = video.current;
    if (!element || !playback.duration) return;
    element.currentTime = Math.max(0, Math.min(seconds, playback.duration));
    setPlayback(readPlayback(element));
  }

  function togglePlayback() {
    const element = video.current;
    if (!element) return;
    const next = element.paused || element.ended ? "play" : "pause";
    if (next === "play") {
      if (element.ended) seek(0);
      void element.play().catch(() => {});
    } else {
      element.pause();
    }
  }

  function toggleMute() {
    const element = video.current;
    if (!element) return;
    if (!element.volume) element.volume = 1;
    element.muted = !playback.silent;
  }

  async function toggleFullscreen() {
    const element = stage.current;
    if (!element) return;
    if (document.fullscreenElement === element) {
      await document.exitFullscreen().catch(() => {});
      return;
    }
    if (element.hasAttribute("popover")) {
      element.hidePopover();
      element.removeAttribute("popover");
      setFullscreen(false);
      return;
    }
    if (document.fullscreenEnabled && element.requestFullscreen) {
      try {
        await element.requestFullscreen();
        return;
      } catch {}
    }
    if (typeof element.showPopover === "function") {
      element.setAttribute("popover", "auto");
      element.showPopover();
      setFullscreen(true);
      return;
    }
    (video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null)?.webkitEnterFullscreen?.();
  }

  const playText = playback.ended ? "Replay" : playback.paused ? "Play" : "Pause";
  const percent = (seconds: number) => playback.duration ? Math.max(0, Math.min(seconds / playback.duration, 1)) : 0;

  return <>
    <button className={styles.pictureButton} type="button" aria-label={playText} tabIndex={-1} onClick={togglePlayback} />
    <div className={styles.controls} role="group" aria-label="Video controls" onKeyDown={(event) => {
      if (event.target instanceof HTMLInputElement || event.altKey || event.ctrlKey || event.metaKey) return;
      switch (event.key.toLowerCase()) {
        case "arrowleft": seek(playback.time - 5); break;
        case "arrowright": seek(playback.time + 5); break;
        case "k": togglePlayback(); break;
        case "m": toggleMute(); break;
        case "f": void toggleFullscreen(); break;
        default: return;
      }
      event.preventDefault();
    }}>
      <div className={styles.scrub} style={{ "--played": percent(playback.time), "--loaded": percent(playback.bufferedUntil) } as CSSProperties}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || !playback.duration) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const fraction = Math.max(0, Math.min((event.clientX - bounds.left) / bounds.width, 1));
          setHoverTime(fraction * playback.duration);
        }} onPointerLeave={() => setHoverTime(null)}>
        <span className={styles.track} aria-hidden="true"><span /><span /></span>
        <input type="range" min="0" max={playback.duration || 1} step=".1" value={playback.time} disabled={!playback.duration}
          aria-label="Seek video" aria-valuetext={`${clock(playback.time)} of ${clock(playback.duration)}`} onChange={(event) => seek(event.currentTarget.valueAsNumber)} />
        {hoverTime !== null && <span className={styles.previewTime} style={{ "--position": `${percent(hoverTime) * 100}%` } as CSSProperties} aria-hidden="true">{clock(hoverTime)}</span>}
      </div>
      <div className={styles.row}>
        <button ref={playButton} type="button" onClick={togglePlayback} aria-label={playText} title={playText}>{playback.ended ? <Icon name="replay" /> : <PlaybackIcon paused={playback.paused} />}</button>
        <span className={styles.time} aria-hidden="true">{clock(playback.time)} <span>/ {clock(playback.duration)}</span></span>
        <div className={styles.sound}>
          <button type="button" onClick={toggleMute} aria-label={playback.silent ? "Unmute" : "Mute"} title={playback.silent ? "Unmute" : "Mute"}>
            <Icon name={playback.silent ? "mute" : "sound"} />
          </button>
          <div className={styles.volume}>
            <input type="range" min="0" max="1" step=".05" aria-label="Volume" value={playback.silent ? 0 : playback.volume}
              onChange={(event) => {
                const element = video.current;
                if (!element) return;
                element.volume = event.currentTarget.valueAsNumber;
                element.muted = !element.volume;
              }} />
          </div>
        </div>
        <button type="button" onClick={() => { void toggleFullscreen(); }} aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"} title={fullscreen ? "Exit fullscreen" : "Fullscreen"}><Icon name={fullscreen ? "shrink" : "expand"} /></button>
      </div>
    </div>
  </>;
}
