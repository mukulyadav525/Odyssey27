"use client";

import { place, Text, type At } from "./design";
import { useTell } from "./Shell";

type Props = { film: { title: string; text: string; still: string; video: string }; at: At; big?: boolean; children?: React.ReactNode };

/** A film still with a play button. It opens the film's link, or says plainly that there is none yet. */
export function Film({ film, at, big, children }: Props) {
  const tell = useTell();
  const wide = (at[2] ?? 0) > 400;
  const inside = (
    <>
      <img src={film.still} alt="" />
      <span className="film-shade" style={{ top: big ? "46.5%" : "41.7%" }} />
      <svg className="at film-play" style={place(big ? [707, 330, 180, 180] : [24, 24, 60, 60])} viewBox="0 0 180 180" aria-hidden>
        <circle cx="90" cy="90" r="90" fill={big ? "#f0a93b" : "#fbe8cf"} /><path d="M70 52L132 90L70 128Z" fill="#5d1004" />
      </svg>
      {big ? (
        <>
          <Text as="span" tight at={[56, 650]} size={76} weight={900} color="#fff3dc">{film.title}</Text>
          <Text as="span" at={[60, 745, 820]} size={30} weight={500}>{film.text}</Text>
        </>
      ) : (
        <>
          <Text as="span" at={[24, 375, (at[2] ?? 0) - 40]} size={wide ? 40 : 28} weight={800} track={wide ? -2 : undefined} color="#fff3dc">{film.title}</Text>
          <Text as="span" at={[24, wide ? 428 : 420, (at[2] ?? 0) - 48]} size={24} weight={500} color="#f0c987">{film.text}</Text>
        </>
      )}
      {children}
    </>
  );
  const shared = { className: "at film keep", style: place(at, { borderRadius: big ? "1.75rem" : "1.25rem" }), "data-rise": true };
  return film.video
    ? <a {...shared} href={film.video} target="_blank" rel="noreferrer">{inside}</a>
    : <button {...shared} type="button" onClick={() => tell("This film is not uploaded yet. It will be on @iiitdodyssey first.")}>{inside}</button>;
}
