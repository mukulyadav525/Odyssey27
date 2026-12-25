"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./Wordmark";

const READY = "odyssey:ready";
/** The opening on Home says when its 3D scene has drawn its first frame. */
export const ready = () => { (window as Window & { sceneReady?: boolean }).sceneReady = true; dispatchEvent(new Event(READY)); };

/**
 * The welcome screen on a first visit: sunset clouds that part. It leaves as soon as the lettering and the first pictures are there, and never holds the page
 * for more than three seconds. Moving between pages doesn't bring it back.
 */
export function Loader() {
  const [state, setState] = useState<"on" | "leaving" | "gone">("on");
  const home = useRef(usePathname() === "/");

  useEffect(() => {
    const until = (name: string) => new Promise<void>((done) => addEventListener(name, () => done(), { once: true }));
    const wait = (time: number) => new Promise<void>((done) => setTimeout(done, time));
    let closed = false;
    const scene = !home.current || (window as Window & { sceneReady?: boolean }).sceneReady ? null : until(READY);
    const page = document.readyState === "complete" ? null : until("load");
    Promise.race([Promise.all([scene, page, document.fonts.ready]), wait(3000)])
      .then(() => { if (!closed) setState("leaving"); return wait(900); })
      .then(() => { if (!closed) setState("gone"); });
    return () => { closed = true; };
  }, []);

  if (state === "gone") return null;
  return (
    <div className={`loader loader-${state}`} role="status" aria-label="Loading">
      <span className="cloud cloud-l" aria-hidden /><span className="cloud cloud-r" aria-hidden />
      <img src="/img/emblem.webp" alt="" />
      <Wordmark />
      <i aria-hidden />
    </div>
  );
}
