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
        <Link href="/" className="nav-mark" aria-label="Odyssey home"><img src="/img/odyssey-logo.webp" alt="" width="797" height="851" /></Link>
        <button type="button" className="nav-all" onClick={openPages}>
          <CardIcon /> <Word text="menu" still />
        </button>
        <nav aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}><Word text={item.name} still /></Link>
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

/** The six groups fold away. They start open on a laptop, where they fold together, and closed on a phone, where they open one by one. */
function Footer() {
  const [open, setOpen] = useState<string[] | null>(null);
  const openPages = useOpenPages();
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
            <div>{room.pages.filter((page) => !page.minor).map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}</div>
          </nav>
        ))}
      </div>
      <button type="button" className="btn btn-line btn-small footer-all" onClick={openPages}><CardIcon /> All {rooms.reduce((sum, room) => sum + room.pages.length, 0)} pages</button>
    </footer>
  );
}

/** A link styled as a button that opens the pop-up card instead of a page. */
export function PagesButton({ children, className = "btn btn-line" }: { children: ReactNode; className?: string }) {
  const openPages = useOpenPages();
  return <button type="button" className={className} onClick={openPages}>{children}</button>;
}
