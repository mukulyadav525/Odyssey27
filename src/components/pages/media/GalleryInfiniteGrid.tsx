import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { infiniteGallery, type gallery } from "@/content/fest";
import styles from "./GalleryInfiniteGrid.module.css";

type Photo = (typeof gallery)[number];

type Props = {
  photos: Photo[];
  viewerOpen: boolean;
  onPick: (photo: Photo) => void;
};

const mod = (value: number, period: number) => ((value % period) + period) % period;
const arrowDirections: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [1, 0],
  ArrowRight: [-1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
};

function arrangePhotos(photos: Photo[], viewportWidth: number, viewportHeight: number) {
  const compact = viewportWidth < 520;
  const baseWidth = Math.ceil(viewportWidth * (compact ? 1.7 : 1.55));
  const rowSize = Math.max(5, Math.round(baseWidth / (compact ? 142 : 238)));
  const width = Math.ceil(baseWidth * 1.1);
  const tiles: { photo: Photo; x: number; y: number; width: number; height: number }[] = [];
  let height = 0;
  let tallestRow = 0;
  if (!photos.length) return { tiles, width, height };

  const rowsPerSet = Math.max(1, Math.round(photos.length / rowSize));
  let setIndex = 0;

  do {
    for (let rowIndex = 0; rowIndex < rowsPerSet; rowIndex += 1) {
      const first = Math.floor(rowIndex * photos.length / rowsPerSet);
      const last = Math.floor((rowIndex + 1) * photos.length / rowsPerSet);
      const row = photos.slice(first, last);
      const totalRatio = row.reduce((total, photo) => total + photo.width / photo.height, 0);
      const rowHeight = width / totalRatio;
      const shift = setIndex % 2 ? Math.ceil(row.length / 2) : 0;
      let x = 0;
      for (let column = 0; column < row.length; column += 1) {
        const photo = row[(column + shift) % row.length];
        const photoWidth = rowHeight * photo.width / photo.height;
        tiles.push({ photo, x, y: height, width: photoWidth, height: rowHeight });
        x += photoWidth;
      }
      height += rowHeight;
      tallestRow = Math.max(tallestRow, rowHeight);
    }
    setIndex += 1;
  } while (height < viewportHeight + tallestRow);

  return { tiles, width, height };
}

export function GalleryInfiniteGrid({ photos, viewerOpen, onPick }: Props) {
  const viewport = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const position = useRef({ x: 0, y: 0 });
  const [paused, setPaused] = useState(false);
  const [size, setSize] = useState({ width: 1200, height: 600 });
  const layout = useMemo(() => arrangePhotos(photos, size.width, size.height), [photos, size]);

  useLayoutEffect(() => {
    const surface = viewport.current;
    if (!surface) return;
    const measure = () => {
      const width = surface.clientWidth;
      const height = surface.clientHeight;
      if (!width || !height) return;
      setSize((current) => current.width === width && current.height === height ? current : { width, height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const surface = viewport.current;
    const plane = grid.current;
    if (!surface || !plane) return;

    const tiles = Array.from(plane.children, (element, index) => ({
      element: element as HTMLElement,
      ...layout.tiles[index],
      columnCopy: Infinity,
      rowCopy: Infinity,
    }));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const offset = position.current;
    const { width, height } = size;
    let pointer: { x: number; y: number } | null = null;
    let drag: { id: number; x: number; y: number; moved: boolean } | null = null;
    let visible = false;
    let keyboardFocus = Boolean(surface.contains(document.activeElement) && document.activeElement?.matches(":focus-visible"));
    let suppressClick = false;
    let request = 0;
    let lastTime = 0;

    function paint() {
      offset.x = -mod(-offset.x, layout.width);
      offset.y = -mod(-offset.y, layout.height);
      for (const tile of tiles) {
        const columnCopy = -Math.floor((tile.x + offset.x + tile.width) / layout.width);
        const rowCopy = -Math.floor((tile.y + offset.y + tile.height) / layout.height);
        if (tile.columnCopy === columnCopy && tile.rowCopy === rowCopy) continue;
        tile.columnCopy = columnCopy;
        tile.rowCopy = rowCopy;
        tile.element.style.transform = `translate(${tile.x + columnCopy * layout.width}px, ${tile.y + rowCopy * layout.height}px)`;
      }
      plane!.style.transform = `translate3d(${offset.x}px, ${offset.y}px, 0)`;
    }

    function drift(time: number) {
      const elapsed = lastTime ? Math.min(time - lastTime, 32) : 0;
      lastTime = time;
      const cursorSensitivity = .18;
      const steerX = pointer ? (pointer.x / width - .5) * cursorSensitivity : 0;
      const steerY = pointer ? (pointer.y / height - .5) * cursorSensitivity : 0;
      offset.x -= elapsed * (.014 + steerX);
      offset.y -= elapsed * (.008 + steerY);
      paint();
      request = requestAnimationFrame(drift);
    }

    function syncMotion() {
      const canDrift = visible && !document.hidden && !media.matches && !paused && !viewerOpen && !drag && !keyboardFocus;
      if (canDrift && !request) request = requestAnimationFrame(drift);
      if (!canDrift && request) {
        cancelAnimationFrame(request);
        request = 0;
        lastTime = 0;
      }
    }

    function trackPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse" || drag || media.matches) return;
      const bounds = surface!.getBoundingClientRect();
      pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function clearPointer() {
      pointer = null;
    }

    function startDrag(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary || drag) return;
      suppressClick = false;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
      syncMotion();
    }

    function moveDrag(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      const deltaX = event.clientX - drag.x;
      const deltaY = event.clientY - drag.y;
      if (!drag.moved && (Math.hypot(deltaX, deltaY) < 5
        || (event.pointerType === "touch" && Math.abs(deltaY) > Math.abs(deltaX)))) return;
      if (!drag.moved) {
        surface!.setPointerCapture(event.pointerId);
        surface!.setAttribute("data-dragging", "");
        drag.moved = true;
      }
      offset.x += deltaX;
      offset.y += deltaY;
      drag.x = event.clientX;
      drag.y = event.clientY;
      paint();
    }

    function glintAtRelease(event: PointerEvent) {
      if (media.matches) return;
      const tile = document.elementFromPoint(event.clientX, event.clientY)?.closest("button");
      const glint = tile?.querySelector<HTMLElement>("[data-seam-glint]");
      if (!tile || !glint || !plane!.contains(tile)) return;

      const bounds = tile.getBoundingClientRect();
      const start = Math.max(0, Math.min(event.clientX - bounds.left - 24, bounds.width - 48));
      const finish = Math.min(start + 22, bounds.width - 40);
      glint.getAnimations().forEach((animation) => animation.cancel());
      glint.animate([
        { opacity: 0, transform: `translateX(${start}px)` },
        { opacity: .75, offset: .3 },
        { opacity: 0, transform: `translateX(${finish}px)` },
      ], { duration: 420, easing: "ease-out" });
    }

    function endDrag(event: PointerEvent) {
      if (!drag || event.pointerId !== drag.id) return;
      suppressClick = drag.moved;
      drag = null;
      surface!.removeAttribute("data-dragging");
      if (suppressClick && event.type === "pointerup") glintAtRelease(event);
      if (event.target instanceof Node && surface!.contains(event.target)) trackPointer(event);
      syncMotion();
    }

    function guardClick(event: MouseEvent) {
      if (suppressClick && event.detail !== 0) {
        event.preventDefault();
        event.stopPropagation();
      }
      suppressClick = false;
    }

    function focusPhoto(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
      keyboardFocus = true;
      syncMotion();
      const tile = tiles.find(({ element }) => element === target);
      if (!tile) return;
      const x = tile.x + tile.columnCopy * layout.width + offset.x + tile.width / 2;
      const y = tile.y + tile.rowCopy * layout.height + offset.y + tile.height / 2;
      if (x < tile.width / 2 || x > width - tile.width / 2 || y < tile.height / 2 || y > height - tile.height / 2) {
        offset.x += width / 2 - x;
        offset.y += height / 2 - y;
        paint();
      }
    }

    function releaseFocus(event: FocusEvent) {
      if (event.relatedTarget instanceof Node && surface!.contains(event.relatedTarget)) return;
      keyboardFocus = false;
      syncMotion();
    }

    function panWithKeyboard(event: KeyboardEvent) {
      if (event.target !== surface) return;
      if (event.key === " ") {
        event.preventDefault();
        setPaused((current) => !current);
        return;
      }
      const direction = arrowDirections[event.key];
      if (!direction) return;
      event.preventDefault();
      offset.x += direction[0] * width / 4;
      offset.y += direction[1] * height / 4;
      paint();
    }

    plane.setAttribute("data-ready", "");
    paint();

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    intersection.observe(surface);

    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    surface.addEventListener("pointermove", trackPointer, options);
    surface.addEventListener("pointerleave", clearPointer, options);
    surface.addEventListener("pointerdown", startDrag, options);
    window.addEventListener("pointermove", moveDrag, options);
    window.addEventListener("pointerup", endDrag, options);
    surface.addEventListener("pointercancel", endDrag, options);
    surface.addEventListener("lostpointercapture", endDrag, options);
    surface.addEventListener("click", guardClick, { ...options, capture: true });
    surface.addEventListener("focusin", focusPhoto, options);
    surface.addEventListener("focusout", releaseFocus, options);
    surface.addEventListener("keydown", panWithKeyboard, options);
    document.addEventListener("visibilitychange", syncMotion, options);
    media.addEventListener("change", () => {
      clearPointer();
      syncMotion();
    }, options);

    return () => {
      listeners.abort();
      intersection.disconnect();
      cancelAnimationFrame(request);
      surface.removeAttribute("data-dragging");
    };
  }, [layout, size, paused, viewerOpen]);

  if (!photos.length) return null;

  return (
    <section className={styles.gallery} aria-label={infiniteGallery.title}>
      <p className="sr" id="infinite-grid-instructions">{infiniteGallery.instructions}</p>
      <div className={styles.viewport} ref={viewport}
        tabIndex={0} role="region" aria-label="Infinite photo grid" aria-describedby="infinite-grid-instructions">
        <div className={styles.grid} ref={grid}>
          {layout.tiles.map(({ photo, width, height }, index) => (
            <button key={index} type="button" className={styles.tile} style={{ width, height }}
              tabIndex={index < photos.length ? 0 : -1} onClick={() => onPick(photo)}
              aria-label={`Open: ${photo.alt}`}>
              <img src={photo.src} alt="" width={photo.width} height={photo.height} draggable={false}
                loading={index < photos.length ? "eager" : "lazy"} />
              <span className={styles.seamGlint} data-seam-glint aria-hidden="true" />
              {index % 4 === 1 && <span className={styles.embroidery} aria-hidden="true" />}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
