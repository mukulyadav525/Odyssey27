"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { FestivalFilm } from "@/content/fest";
import { site } from "@/content/site";
import { FilmControls } from "./FilmControls";

type Quality = 480 | 720;
type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

function connectionInfo() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

function prefersSmallerVideo() {
  const connection = connectionInfo();
  return connection?.saveData
    || (connection?.effectiveType && connection.effectiveType !== "4g")
    || (connection?.downlink !== undefined && connection.downlink < 2)
    || matchMedia("(max-width: 600px) and (pointer: coarse)").matches;
}

function startPreview(video: HTMLVideoElement, slug: string) {
  if (connectionInfo()?.saveData || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!video.hasAttribute("src")) video.src = `/vid/aftermovies/${slug}-preview.mp4?v=4`;
  video.muted = true;
  void video.play().catch(() => {});
}

export function Film({ film, big }: { film: FestivalFilm; big?: boolean }) {
  const [told, setTold] = useState(false);
  const [status, setStatus] = useState<"loading" | "playing" | "error">("playing");
  const [opened, setOpened] = useState(false);
  const active = useRef(false);
  const player = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const slug = film.video?.slug;
  const quality = useRef<Quality>(720);
  const resumeAt = useRef(0);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function stopFallback() {
    if (fallbackTimer.current !== null) clearTimeout(fallbackTimer.current);
    fallbackTimer.current = null;
  }

  useEffect(() => stopFallback, []);

  useEffect(() => {
    const button = card.current;
    const video = preview.current;
    if (!big || !slug || !button || !video) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !active.current) startPreview(video, slug);
      else video.pause();
    }, { threshold: .15 });
    observer.observe(button);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [big, slug]);

  function source(size: Quality) {
    return `/vid/aftermovies/${film.video?.slug}-${size}.mp4?v=3`;
  }

  function play(size: Quality, startAt = 0) {
    const video = player.current;
    if (!video || !film.video) return;
    stopFallback();
    quality.current = size;
    resumeAt.current = startAt;
    setStatus("loading");
    video.poster = film.still;
    video.src = source(size);
    void video.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError" && active.current) {
        stopFallback();
        setStatus("playing");
      }
    });
  }

  function openFilm() {
    if (!film.video) {
      setTold(true);
      return;
    }

    preview.current?.pause();
    active.current = true;
    flushSync(() => setOpened(true));
    play(prefersSmallerVideo() ? 480 : 720);
  }

  function waitForVideo() {
    if (!active.current) return;
    setStatus("loading");
    if (quality.current !== 720 || fallbackTimer.current !== null) return;
    fallbackTimer.current = setTimeout(() => {
      fallbackTimer.current = null;
      const video = player.current;
      if (active.current && video && !video.paused && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        play(480, video.currentTime);
      }
    }, 3000);
  }

  function videoFailed() {
    const video = player.current;
    if (!active.current || !video?.hasAttribute("src")) return;
    if (quality.current === 720) play(480, video.currentTime);
    else setStatus("error");
  }

  return (
    <article className={`film ${big ? "film-big" : ""}`}>
      <div ref={stage} className="film-stage">
        {!opened && (
          <button ref={card} type="button" className="film-cover" onClick={openFilm}
            onPointerEnter={(event) => {
              if (!big && slug && preview.current && event.pointerType === "mouse") startPreview(preview.current, slug);
            }}
            onPointerLeave={() => { if (!big) preview.current?.pause(); }}
            aria-label={film.video ? `Play ${film.title}` : undefined} aria-live={film.video ? undefined : "polite"}>
            <img src={film.still} alt="" loading={big ? "eager" : "lazy"} decoding="async" />
            {slug && <video ref={preview} className="film-preview" aria-hidden="true" muted loop playsInline preload="none"
              onPlaying={(event) => { event.currentTarget.dataset.playing = ""; }}
              onPause={(event) => { delete event.currentTarget.dataset.playing; }} />}
            {slug && <span className="film-play" aria-hidden><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>}
            <span className="film-text">
              <strong>{film.title}</strong>
              <span>{told ? `Find updates on ${site.handle}.` : film.text}</span>
            </span>
          </button>
        )}
        {film.video && (
          <video ref={player} className="film-player" hidden={!opened} playsInline preload="none"
            aria-label={film.title}
            onWaiting={waitForVideo}
            onPlaying={(event) => {
              for (const other of document.querySelectorAll<HTMLVideoElement>(".film-player")) {
                if (other !== event.currentTarget) other.pause();
              }
              stopFallback();
              setStatus("playing");
            }}
            onPause={() => { stopFallback(); setStatus((current) => current === "error" ? current : "playing"); }}
            onLoadedMetadata={(event) => {
              if (resumeAt.current > 0) event.currentTarget.currentTime = resumeAt.current;
              resumeAt.current = 0;
            }}
            onError={videoFailed} />
        )}
        {opened && <FilmControls video={player} stage={stage} />}
        {opened && status !== "playing" && <p className="film-status" role="status">
          {status === "loading" ? "Loading video…" : <>Playback could not start. <a href={source(480)}>Open the video file</a>.</>}
        </p>}
      </div>
      {opened && <h2 className="film-caption">{film.title}</h2>}
    </article>
  );
}
