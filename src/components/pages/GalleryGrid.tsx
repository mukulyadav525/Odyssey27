"use client";

import { useRef, useState } from "react";
import { gallery } from "@/content/fest";
import { Filters } from "../Filters";

/** Stamp-framed photos with filters. Choosing one opens it larger. */
export function GalleryGrid() {
  const [kind, setKind] = useState("All");
  const [picked, setPicked] = useState<(typeof gallery)[number] | null>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const shown = gallery.filter((photo) => kind === "All" || photo.kinds.includes(kind));
  return (
    <>
      <Filters label="Show" options={["All", "On stage", "The crowd", "Artwork"]} value={kind} onChange={setKind} />
      <div className="wrap gallery" key={kind}>
        {shown.map((photo) => (
          <button
            key={photo.src}
            type="button"
            className={`stamp ${photo.shape}`}
            onClick={() => { setPicked(photo); viewer.current?.showModal(); }}
            aria-label={`Open: ${photo.alt}`}
          >
            <img src={photo.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <dialog ref={viewer} className="viewer" onClick={(event) => event.target === event.currentTarget && viewer.current?.close()} aria-label="Photo">
        {picked && <figure><img src={picked.src} alt={picked.alt} /><figcaption>{picked.alt}</figcaption></figure>}
        <button type="button" className="btn btn-cream btn-small" onClick={() => viewer.current?.close()}>Close</button>
      </dialog>
    </>
  );
}
