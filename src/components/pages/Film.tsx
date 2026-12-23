"use client";

import { useState } from "react";
import { site } from "@/content/site";

type Props = { film: { title: string; text: string; still: string; video: string }; big?: boolean };

/** A film still with a play button. It opens the film's link, or says plainly that there is none yet. */
export function Film({ film, big }: Props) {
  const [told, setTold] = useState(false);
  const inside = (
    <>
      <img src={film.still} alt="" />
      <span className="film-play" aria-hidden><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
      <span className="film-text">
        <strong>{film.title}</strong>
        <span>{told ? <>Not uploaded here yet. It will be on {site.handle} first.</> : film.text}</span>
      </span>
    </>
  );
  const className = `film ${big ? "film-big" : ""}`;
  return film.video ? (
    <a className={className} href={film.video} target="_blank" rel="noreferrer">{inside}</a>
  ) : (
    <button type="button" className={className} onClick={() => setTold(true)} aria-live="polite">{inside}</button>
  );
}
