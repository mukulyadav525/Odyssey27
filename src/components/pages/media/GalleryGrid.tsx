"use client";

import { useRef, useState } from "react";
import { gallery } from "@/content/fest";
import { Filters } from "@/components/Filters";
import { GalleryArc } from "./GalleryArc";
import { GalleryRibbon } from "./GalleryRibbon";
import { GalleryInfiniteGrid } from "./GalleryInfiniteGrid";
import { arrangeBaraatPhotos, GalleryWall } from "./GalleryWall";

/** Stamp-framed photos with filters. Choosing one opens it larger. */
export function GalleryGrid({ baraatPreview = false, infinitePreview = false, ribbonPreview = false, curved = false }: { baraatPreview?: boolean; infinitePreview?: boolean; ribbonPreview?: boolean; curved?: boolean } = {}) {
  const [kind, setKind] = useState("All");
  const [picked, setPicked] = useState<(typeof gallery)[number] | null>(null);
  const [wallPaused, setWallPaused] = useState(false);
  const viewer = useRef<HTMLDialogElement>(null);
  const shown = curved ? gallery : gallery.filter((photo) => kind === "All" || photo.year === kind || photo.kinds.includes(kind));
  const preview = baraatPreview ? arrangeBaraatPhotos(shown) : null;
  const viewerPhotos = preview?.lead ? [preview.lead, ...preview.groups.flatMap((group) => group.photos)] : shown;
  const step = (way: 1 | -1) => setPicked(viewerPhotos[(viewerPhotos.findIndex((photo) => photo === picked) + way + viewerPhotos.length) % viewerPhotos.length]);
  const toggleMotion = () => setWallPaused((paused) => !paused);

  function openPhoto(photo: (typeof gallery)[number]) {
    setPicked(photo);
    viewer.current?.showModal();
  }

  return (
    <>
      {!infinitePreview && !curved && <Filters label="Show" options={["All", "2024", "2023", "Nirvana Night", "The crowd", "Around campus"]} value={kind} onChange={setKind} />}
      {curved ? (
        <GalleryArc photos={gallery} viewerOpen={picked !== null} onPick={openPhoto} />
      ) : infinitePreview ? (
        <GalleryInfiniteGrid photos={gallery} viewerOpen={picked !== null} onPick={openPhoto} />
      ) : ribbonPreview ? (
        <GalleryRibbon photos={shown} viewerOpen={picked !== null} onPick={openPhoto} key={kind} />
      ) : preview ? (
        <GalleryWall arrangement={preview} photoCount={shown.length} paused={wallPaused} viewerOpen={picked !== null}
          onTogglePause={toggleMotion} onPick={openPhoto} />
      ) : <div className="wrap gallery" key={kind}>
        {shown.map((photo) => (
          <button
            key={photo.src}
            type="button"
            className={`stamp ${photo.shape}`}
            onClick={() => openPhoto(photo)}
            aria-label={`Open: ${photo.alt}`}
          >
            <img src={photo.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>}
      <dialog ref={viewer} className="viewer" onClose={() => setPicked(null)} onClick={(event) => event.target === event.currentTarget && viewer.current?.close()} aria-label="Photo" onKeyDown={(event) => { if (event.key === "ArrowRight") step(1); if (event.key === "ArrowLeft") step(-1); }}>
        {picked && <figure key={picked.src}><img src={picked.src} alt={picked.alt} /><figcaption>{picked.alt}{curved ? "." : `, ${picked.year}.`} <a className="link" href={picked.link} target="_blank" rel="noreferrer">Photo: {picked.credit}</a></figcaption></figure>}
        <div className="btns viewer-buttons">
          <button type="button" className="btn btn-cream btn-small" onClick={() => step(-1)}>Previous</button>
          <button type="button" className="btn btn-gold btn-small" onClick={() => viewer.current?.close()}>Close</button>
          <button type="button" className="btn btn-cream btn-small" onClick={() => step(1)}>Next</button>
        </div>
      </dialog>
    </>
  );
}
