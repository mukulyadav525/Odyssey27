"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { mainNav, rooms, site } from "@/content/site";
import { prefersStill, visit } from "@/lib/hooks";
import { Entrances } from "./Entrances";
import { Motion } from "./Motion";
import { PopupCard } from "./PopupCard";
import { Word } from "./Word";
import { Wordmark } from "./Wordmark";

const OpenPages = createContext<() => void>(() => {});

/** Opens the pop-up card that lists every page. */
export const useOpenPages = () => useContext(OpenPages);

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [navState, setNavState] = useState<"top" | "shown" | "hidden">("top");
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (prefersStill()) return;
    const smooth = new Lenis({ lerp: 0.14, anchors: true });
    lenis.current = smooth;
    let frame = requestAnimationFrame(function tick(time) {
      smooth.raf(time);
      frame = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(frame);
      smooth.destroy();
      lenis.current = null;
    };
  }, []);

  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (y < 40) setNavState("top");
      else if (Math.abs(y - last) > 6) setNavState(y > last ? "hidden" : "shown");
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // Moving to another page closes the card and drops any leftover scroll momentum.
  // Next.js decides where the new page starts, so the Back button returns to the same spot.
  useEffect(() => {
    setOpen(false);
    if (pathname !== "/") visit.opened = true;
    lenis.current?.stop();
    lenis.current?.start();
  }, [pathname]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open) {
      if (!element.open) element.showModal();
      lenis.current?.stop();
      document.documentElement.classList.add("locked");
    } else {
      element.close();
      lenis.current?.start();
      document.documentElement.classList.remove("locked");
    }
  }, [open]);

  const openPages = useCallback(() => setOpen(true), []);

  return (
    <OpenPages.Provider value={openPages}>
      <a className="skip" href="#content">Skip to the page</a>
      <header className={`nav nav-${navState}`}>
        <Link href="/" className="nav-mark" aria-label="Odyssey home"><Wordmark /></Link>
        <button type="button" className="nav-all" onClick={openPages}>
          <CardIcon /> All pages
        </button>
        <nav aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-label={item.label} aria-current={pathname === item.href ? "page" : undefined}>
              <Word text={item.word} still />
            </Link>
          ))}
        </nav>
        <Link href="/passes" className="nav-pass"><Word text="passes" still /></Link>
      </header>
      <div id="content">{children}</div>
      <Entrances />
      <Motion />
      <Footer />
      <dialog ref={dialog} className="pages-dialog" aria-label="All pages" onClose={() => setOpen(false)} data-lenis-prevent>
        {open && (
          <>
            <button type="button" className="dialog-close" onClick={() => setOpen(false)} aria-label="Close">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            <PopupCard onLeave={() => setOpen(false)} />
          </>
        )}
      </dialog>
    </OpenPages.Provider>
  );
}

export function CardIcon() {
  return (
    <svg className="card-icon" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 6.5V21M12 6.5C9.5 4.2 6.5 3.5 3 3.8v14.4c3.500-.3 6.5.4 9 2.8M12 6.5c2.500-2.3 5.5-3 9-2.7v14.400c-3.5-.3-6.5.4-9 2.8" />
    </svg>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <Wordmark className="footer-mark" />
        <address>
          <p>{site.dates}<br />{site.place}</p>
          <p>
            <a href={`mailto:${site.email}`}>{site.email}</a><br />
            <a href={site.instagram} target="_blank" rel="noreferrer">{site.handle}</a>
          </p>
        </address>
      </div>
      <div className="footer-cols">
        {rooms.map((room) => (
          <nav key={room.name} aria-label={room.name}>
            <h2>{room.name}</h2>
            {room.pages.map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}
          </nav>
        ))}
      </div>
    </footer>
  );
}

/** A link styled as a button that opens the pop-up card instead of a page. */
export function PagesButton({ children, className = "btn btn-line" }: { children: ReactNode; className?: string }) {
  const openPages = useOpenPages();
  return <button type="button" className={className} onClick={openPages}>{children}</button>;
}
