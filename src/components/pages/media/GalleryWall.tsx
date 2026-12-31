import { useEffect, useRef } from "react";
import { galleryPreview, type gallery } from "@/content/fest";
import { Heading } from "@/components/Heading";
import styles from "./GalleryWall.module.css";

type Photo = (typeof gallery)[number];

type Props = {
  arrangement: ReturnType<typeof arrangeBaraatPhotos>;
  photoCount: number;
  paused: boolean;
  viewerOpen: boolean;
  onTogglePause: () => void;
  onPick: (photo: Photo) => void;
};

const leadPhoto = "/img/past/crowd-24.webp";
const stagePhoto = "/img/past/purple-stage.webp";
const umbrellaLights = [[15, 154], [39, 144], [65, 141], [91, 149], [117, 133], [145, 124], [170, 126], [193, 132], [219, 116], [248, 108], [275, 110], [292, 115]];

export function arrangeBaraatPhotos(photos: Photo[]) {
  const lead = photos.find((photo) => photo.src === leadPhoto)
    ?? photos.find((photo) => photo.shape !== "tall")
    ?? photos[0];
  const remaining = photos.filter((photo) => photo !== lead);
  const groups = galleryPreview.scenes.map((title) => ({
    title,
    photos: remaining.filter((photo) => galleryPreview.scenes.find((scene) => photo.kinds.includes(scene)) === title),
  }));
  const stage = groups.find((group) => group.title === "Nirvana Night");
  if (stage) stage.photos.sort((first, second) => Number(second.src === stagePhoto) - Number(first.src === stagePhoto));
  return { lead, groups };
}

function Umbrella() {
  return (
    <div className={styles.umbrella}>
      <img src="/img/umbrella.webp" alt="" width={306} height={335} />
      <svg viewBox="0 0 306 335" className={styles.bulbs}>
        {umbrellaLights.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}
      </svg>
    </div>
  );
}

export function GalleryWall({ arrangement, photoCount, paused, viewerOpen, onTogglePause, onPick }: Props) {
  const opening = useRef<HTMLDivElement>(null);
  const { lead, groups } = arrangement;

  useEffect(() => {
    const scene = opening.current;
    if (!scene || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      scene.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  function photoButton(photo: Photo, featured = false) {
    return (
      <button key={photo.src} type="button" className={styles.photo} data-wide={featured || undefined}
        onClick={() => onPick(photo)} aria-label={`Open: ${photo.alt}`}>
        <img src={photo.src} alt="" loading={photo === lead ? "eager" : "lazy"} draggable={false} />
      </button>
    );
  }

  if (!lead) return null;

  return (
    <div className={styles.wall}>
      <div className={styles.opening} ref={opening} data-paused={paused || viewerOpen || undefined}>
        <div className={styles.panorama}>{photoButton(lead, true)}</div>
        <div className={styles.lane} aria-hidden="true">
          <div className={styles.procession}><Umbrella /><Umbrella /></div>
        </div>
        <div className={styles.photoBar}>
          <span aria-live="polite">{photoCount} {photoCount === 1 ? "photo" : "photos"}</span>
          <button className={styles.motionToggle} type="button" onClick={onTogglePause}>
            {paused ? "Resume motion" : "Pause motion"}
          </button>
        </div>
      </div>
      {groups.map(({ title, photos }) => photos.length > 0 && (
        <section key={title} className={styles.scene}>
          <Heading text={title.toLowerCase()} />
          <div className={styles.photos}>
            {photos.map((photo) => photoButton(photo, photo.src === stagePhoto))}
          </div>
        </section>
      ))}
    </div>
  );
}
