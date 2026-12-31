"use client";

import { useEffect, useRef, useState } from "react";
import type { FestivalFilm } from "@/content/fest";
import { site } from "@/content/site";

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
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const heroVisible = useRef(false);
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
      heroVisible.current = entry.isIntersecting;
      if (entry.isIntersecting && !dialog.current?.open) startPreview(video, slug);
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
      if (error instanceof DOMException && error.name === "NotAllowedError" && dialog.current?.open) {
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
    dialog.current?.showModal();
    play(prefersSmallerVideo() ? 480 : 720);
  }

  function closeFilm() {
    stopFallback();
    resumeAt.current = 0;
    const video = player.current;
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
    setStatus("playing");
    if (big && slug && heroVisible.current && preview.current) startPreview(preview.current, slug);
  }

  function waitForVideo() {
    if (!dialog.current?.open) return;
    setStatus("loading");
    if (quality.current !== 720 || fallbackTimer.current !== null) return;
    fallbackTimer.current = setTimeout(() => {
      fallbackTimer.current = null;
      const video = player.current;
      if (dialog.current?.open && video && !video.paused && video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) {
        play(480, video.currentTime);
      }
    }, 3000);
  }

  function videoFailed() {
    const video = player.current;
    if (!dialog.current?.open || !video?.hasAttribute("src")) return;
    if (quality.current === 720) play(480, video.currentTime);
    else setStatus("error");
  }

  return (
    <>
      <button ref={card} type="button" className={`film ${big ? "film-big" : ""}`} onClick={openFilm}
        onPointerEnter={(event) => {
          if (!big && slug && preview.current && event.pointerType === "mouse") startPreview(preview.current, slug);
        }}
        onPointerLeave={() => { if (!big) preview.current?.pause(); }}
        aria-label={film.video ? `Play ${film.title}` : undefined} aria-live={film.video ? undefined : "polite"}>
        <img src={film.still} alt="" loading={big ? "eager" : "lazy"} decoding="async" />
        {slug && <video ref={preview} className="film-preview" aria-hidden="true" muted loop playsInline preload="none"
          onPlaying={(event) => { event.currentTarget.dataset.playing = ""; }}
          onPause={(event) => { delete event.currentTarget.dataset.playing; }} />}
        <span className="film-play" aria-hidden><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
        <span className="film-text">
          <strong>{film.title}</strong>
          <span>{told ? <>Not uploaded here yet. It will be on {site.handle} first.</> : film.text}</span>
        </span>
      </button>
      {film.video && (
        <dialog ref={dialog} className={`film-dialog${film.video.portrait ? " film-dialog-portrait" : ""}`} aria-label={film.title}
          onClose={closeFilm} onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
          <div className="film-dialog-body">
            <div className="film-dialog-head">
              <h2>{film.title}</h2>
              <button type="button" className="btn btn-cream btn-small" onClick={() => dialog.current?.close()}>Close</button>
            </div>
            <video ref={player} controls playsInline preload="none" aria-label={film.title} data-center-crop={film.video.centerCrop || undefined}
              onWaiting={waitForVideo}
              onPlaying={() => { stopFallback(); setStatus("playing"); }}
              onPause={() => { stopFallback(); setStatus((current) => current === "error" ? current : "playing"); }}
              onLoadedMetadata={(event) => {
                if (resumeAt.current > 0) event.currentTarget.currentTime = resumeAt.current;
                resumeAt.current = 0;
              }}
              onError={videoFailed} />
            <p className="film-status" role="status">
              {status === "loading" ? "Loading video…" : status === "error"
                ? <>Playback could not start. <a href={source(480)} target="_blank" rel="noreferrer">Open the video file</a>.</>
                : null}
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
