"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { mainNav, rooms, site } from "@/content/site";
import { prefersStill } from "@/lib/hooks";
import { Entrances } from "./Entrances";
import { Loader } from "./Loader";
import { Motion } from "./Motion";
import { PopupCard } from "./PopupCard";
import { Word } from "./Word";
import { Wordmark } from "./Wordmark";

const OpenPages = createContext<() => void>(() => {});

const navArtwork: Record<string, ReactNode> = {
  "/": <path d="M12 2c1.1 6 3.9 8.8 10 10-6.1 1.2-8.9 4-10 10-1.2-6-4-8.8-10-10 6-1.2 8.8-4 10-10Z" fill="var(--gold)" stroke="var(--cream)" />,
  menu: (
    <g className="nav-confetti" stroke="var(--gold)">
      <path d="m5 18-2-9 6-2 3 10Z" fill="var(--rani)" />
      <path d="M9 17V6h7v11Z" fill="var(--cream)" />
      <path d="m13 18 3-10 6 2-3 10Z" fill="var(--rani)" />
    </g>
  ),
  "/schedule": (
    <>
      <g className="nav-scroll-paper">
        <path d="M6 5h13v15H6z" fill="var(--cream)" stroke="var(--gold)" />
        <path d="M9 7v11m7-11v11" stroke="var(--rani)" strokeDasharray=".3 1.5" />
        <path d="m12.5 8 1.7 2-1.7 2-1.7-2Zm-2 6h4m-4 2h4" fill="none" stroke="var(--ink)" />
      </g>
      <rect x="4.5" y="4" width="16" height="2.8" rx="1" fill="var(--gold)" stroke="var(--ink)" />
      <rect className="nav-scroll-roll" x="4.5" y="19" width="16" height="2.8" rx="1" fill="var(--gold)" stroke="var(--ink)" />
    </>
  ),
  "/events": (
    <g className="nav-confetti">
      <path d="M12 11c-3-2-4-6-2-8 3 2 4 5 2 8Zm3 1c0-3 3-5 6-5 0 3-3 5-6 5Z" fill="var(--gold)" />
      <path d="M9 14c-3 0-5-2-6-5 3 0 5 2 6 5Zm7 1c3-1 6 1 7 3-3 1-6 0-7-3Z" fill="var(--rani)" stroke="var(--gold)" />
      <path d="m12 15 1.1 2.8 2.9 1.2-2.9 1.1L12 23l-1.1-2.9L8 19l2.9-1.2Z" fill="var(--cream)" />
      <path d="m18 3 1-1M4 17l-2 1m18 3 1 1" stroke="var(--gold)" strokeLinecap="round" />
    </g>
  ),
  "/sponsors": (
    <g stroke="var(--ink)">
      <circle cx="9" cy="9" r="5" fill="var(--gold)" />
      <circle className="nav-shagun-coin" cx="15.5" cy="15" r="5.7" fill="var(--cream)" />
      <path className="nav-shagun-coin" d="M13 15h5m-2.5-2.5v5" stroke="var(--rani)" />
    </g>
  ),
  "/team": (
    <g className="nav-confetti" stroke="var(--gold)" strokeLinejoin="round">
      <path d="M3 20v-6a4 4 0 0 1 4-4h3v10Zm11 0V9h3a4 4 0 0 1 4 4v7Z" fill="var(--rani)" />
      <circle cx="7" cy="7" r="2.4" fill="var(--cream)" />
      <circle cx="17" cy="5.5" r="2.4" fill="var(--cream)" />
      <path d="M10 20v-5a2 2 0 0 1 4 0v5Z" fill="var(--gold)" />
    </g>
  ),
  "/contact": (
    <g stroke="var(--gold)">
      <path d="M5 12h14v9H5Z" fill="var(--rani)" />
      <g className="nav-letter">
        <path d="M8 5h8v12H8Z" fill="var(--cream)" />
        <path d="M10 8h4m-4 2.5h3" stroke="var(--ink)" />
      </g>
      <path d="m5 12 7 4 7-4v9H5Z" fill="var(--rani)" />
    </g>
  ),
  "/shagun": (
    <>
      <path d="m4 13 8-5 8 5v8H4Z" fill="var(--rani)" stroke="var(--gold)" />
      <g className="nav-shagun-coin">
        <circle cx="12" cy="7" r="4" fill="var(--gold)" stroke="var(--ink)" />
        <circle cx="12" cy="7" r="2.4" fill="none" stroke="var(--ink)" strokeDasharray="1 1" />
      </g>
      <path d="M4 13l8 4 8-4v8H4Z" fill="var(--cream)" stroke="var(--gold)" />
      <path d="m4 21 5-4m11 4-5-4" stroke="var(--rani)" strokeDasharray=".4 1.4" />
    </>
  ),
  "/passes": (
    <g className="nav-ticket" stroke="var(--ink)">
      <path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z" fill="var(--gold)" />
      <path d="M16 8v8" strokeDasharray="1 1" />
      <path d="m10 9 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" fill="var(--rani)" />
    </g>
  ),
};

function NavAccent({ destination }: { destination: string }) {
  return navArtwork[destination] ? (
    <svg className="nav-artwork" viewBox="-2 -2 28 28" aria-hidden="true" focusable="false">
      <g className="nav-artwork-drawing">{navArtwork[destination]}</g>
    </svg>
  ) : null;
}

function NavLabel({ children }: { children: ReactNode }) {
  return (
    <span className="nav-label">
      <span className="nav-frame" aria-hidden="true">
        <span /><span /><span /><span />
      </span>
      {children}
    </span>
  );
}

/** Opens the pop-up card that lists every page. */
export const useOpenPages = () => useContext(OpenPages);

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return pathname === "/mvp" ? children : <PublicShell pathname={pathname}>{children}</PublicShell>;
}

function PublicShell({ children, pathname }: { children: ReactNode; pathname: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const lenis = useRef<Lenis | null>(null);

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
    const onScroll = () => setScrolled(scrollY > 8);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // Moving to another page closes the card and drops any leftover scroll momentum.
  // Next.js decides where the new page starts, so the Back button returns to the same spot.
  useEffect(() => {
    setOpen(false);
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
      <Loader />
      <a className="skip" href="#content">Skip to the page</a>
      <header className={`nav ${scrolled ? "nav-shown" : ""}`}>
        <Link href="/" className="nav-mark nav-interactive" aria-label="Odyssey home">
          <NavLabel><img src="/img/odyssey-logo.webp" alt="" width="797" height="851" /></NavLabel>
          <NavAccent destination="/" />
        </Link>
        <button type="button" className="nav-all nav-interactive" onClick={openPages}>
          <CardIcon /> <NavLabel><Word text="menu" still /></NavLabel>
          <NavAccent destination="menu" />
        </button>
        <nav aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-interactive" aria-current={pathname === item.href ? "page" : undefined}>
              <NavLabel><Word text={item.name} still /></NavLabel>
              <NavAccent destination={item.href} />
            </Link>
          ))}
        </nav>
        <Link href="/passes" className="nav-pass nav-interactive"><NavLabel><Word text="passes" still /></NavLabel><NavAccent destination="/passes" /></Link>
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

/** Links every page. The six groups fold away. They start open on a laptop, where they fold together, and closed on a phone, where they open one by one. */
function Footer() {
  const [open, setOpen] = useState<string[] | null>(null);
  const small = () => matchMedia("(max-width: 860px)").matches;
  const all = rooms.map((room) => room.name);
  useEffect(() => setOpen(small() ? [] : rooms.map((room) => room.name)), []);

  const fold = (name: string) => setOpen((before) => {
    const now = before ?? [];
    if (!small()) return now.length ? [] : all;
    return now.includes(name) ? now.filter((item) => item !== name) : [...now, name];
  });

  return (
    <footer className="footer">
      <div className="footer-top">
        <Wordmark className="footer-mark" />
        <address>
          <p><strong>Dates</strong>{site.dates}</p>
          <p><strong>Venue</strong><a href={site.maps} target="_blank" rel="noreferrer">{site.place}</a></p>
          <p><strong>Write to us</strong><a href={`mailto:${site.email}`}>{site.email}</a></p>
          <p><strong>Instagram</strong><a href={site.instagram} target="_blank" rel="noreferrer">{site.handle}</a></p>
        </address>
      </div>
      <div className="footer-cols">
        {rooms.map((room) => (
          <nav key={room.name} aria-label={room.name} className={open === null ? "" : open.includes(room.name) ? "is-open" : "is-shut"}>
            <h2><button type="button" aria-expanded={open?.includes(room.name) ?? true} onClick={() => fold(room.name)}>{room.name}<svg viewBox="0 0 24 24" aria-hidden><path d="M6 9l6 6 6-6" /></svg></button></h2>
            <div>{room.pages.map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}</div>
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
