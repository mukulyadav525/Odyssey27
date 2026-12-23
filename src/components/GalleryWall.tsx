"use client";

import { useRef, useState } from "react";
import { gallery } from "@/content/fest";
import { Box, Button, Crop, place } from "./design";
import { PhotoFrame } from "./PhotoFrame";

const PILLS: [string, number, number][] = [["All", 574.2, 114.4], ["On stage", 704.6, 200.4], ["The crowd", 921, 220.4], ["Artwork", 1157.4, 188.4]];

/** The wall of framed photos. Choosing one opens it large. The pills dim everything else. */
export function GalleryWall() {
  const [kind, setKind] = useState("All");
  const [picked, setPicked] = useState<(typeof gallery)[number]>();
  const viewer = useRef<HTMLDialogElement>(null);
  // Only the photos of the chosen kind take part.
  const step = (way: 1 | -1) => {
    const shown = gallery.filter((photo) => kind === "All" || photo.kinds.includes(kind) || photo === picked);
    setPicked(shown[(shown.findIndex((photo) => photo === picked) + way + shown.length) % shown.length]);
  };
  return (
    <>
      {PILLS.map(([name, x, w]) => (
        <Button
          key={name} at={[x, 500, w, 77.2]} size={28} pressed={kind === name} onClick={() => setKind(name)}
          bg={kind === name ? "#fbe8cf" : "#4a1430"} color={kind === name ? "#5d1433" : "#fbe8cf"} line={kind === name ? "#fbe8cf" : "#d7a3c2"}
        >
          {name}
        </Button>
      ))}
      <Box at={[160, 640, 1600, 1401.2]} bg="#51102c8c">
        {gallery.map((photo) => {
          const [x, y, w, h] = photo.at;
          return (
            <button
              key={photo.src} type="button" className="at photo keep" style={place([x, y, w, h])} aria-label={`Open: ${photo.alt}`}
              data-off={(kind !== "All" && !photo.kinds.includes(kind)) || undefined}
              onClick={() => { setPicked(photo); viewer.current?.showModal(); }}
            >
              {photo.backing ? (
                <span className="at crop" style={place([47, 47, w - 94, h - 94], { background: photo.backing })}><img className="photo-whole" src={photo.src} alt="" loading="lazy" /></span>
              ) : <Crop at={[47, 47, w - 94, h - 94]} src={photo.src} crop={photo.crop} />}
              <PhotoFrame w={w} h={h} />
            </button>
          );
        })}
      </Box>
      <dialog ref={viewer} className="viewer" aria-label="Photo" onKeyDown={(event) => { if (event.key === "ArrowRight") step(1); if (event.key === "ArrowLeft") step(-1); }} onClick={(event) => event.target === event.currentTarget && viewer.current?.close()}>
        {picked && <img key={picked.src} src={picked.src} alt={picked.alt} style={{ background: picked.backing }} />}
        <div className="viewer-buttons">
          <Button size={28} onClick={() => step(-1)}>Previous</Button>
          <Button size={28} bg="#f0a93b" onClick={() => viewer.current?.close()}>Close</Button>
          <Button size={28} onClick={() => step(1)}>Next</Button>
        </div>
      </dialog>
    </>
  );
}
