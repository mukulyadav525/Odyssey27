"use client";

import Link from "next/link";
import { useState } from "react";
import { pastPhotos, wedding } from "@/content/fest";
import { Heading } from "../Heading";

const filmFrames = [...pastPhotos, ...pastPhotos, ...pastPhotos];
const reversedFrames = [...filmFrames].reverse();

function FilmStrip({ reverse = false }: { reverse?: boolean }) {
  const photos = reverse ? reversedFrames : filmFrames;

  return (
    <div className="past-strip" data-direction={reverse ? "reverse" : undefined}>
      <div className="past-filmstrip">
        {[0, 1].map(copy => (
          <div key={copy} className="past-filmset" aria-hidden={copy === 1 || reverse ? true : undefined}>
            {photos.map((photo, index) => (
              <img
                key={index}
                src={photo.src}
                alt={!reverse && copy === 0 && index < pastPhotos.length ? photo.alt : ""}
                loading="lazy"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function PastNames() {
  const [paused, setPaused] = useState(false);

  return (
    <section className="h-past">
      <div className="wrap"><Heading text="past editions" /></div>
      <div className="h-photos" data-paused={paused || undefined}>
        <div className="past-marquee">
          <FilmStrip />
          <FilmStrip reverse />
        </div>
        <img className="past-camera" src="/img/vintage-camera.svg" alt="" width="300" height="224" loading="lazy" />
      </div>
      <div className="past-controls wrap">
        <Link className="btn btn-cream" href="/past-editions">{wedding.archive}</Link>
        <button
          className="past-playback"
          type="button"
          aria-label={paused ? wedding.playFilm : wedding.pauseFilm}
          onClick={() => setPaused(value => !value)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
            {paused ? <path d="m8 4 12 8-12 8z" /> : <path d="M7 5h3v14H7zm7 0h3v14h-3z" />}
          </svg>
        </button>
      </div>
    </section>
  );
}
