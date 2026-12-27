"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { sponsorTiers } from "@/content/family";
import { footerLinks, mainNav, site } from "@/content/site";
import { prefersStill, visit } from "@/lib/hooks";
import { Entrances } from "./Entrances";
import { Motion } from "./Motion";
import { Menu } from "./Menu";
import { Word } from "./Word";
import { Wordmark } from "./Wordmark";

const OpenPages = createContext<() => void>(() => {});

/** Opens the menu, which lists every page. */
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

  // Moving to another page closes the menu and drops any leftover scroll momentum.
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
      <header className={`nav ${scrolled ? "nav-shown" : ""}`}>
        <Link href="/" className="nav-mark" aria-label="Odyssey home"><img src="/img/odyssey-logo.webp" alt="" width="797" height="851" /></Link>
        <nav aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}><Word text={item.name} still /></Link>
          ))}
        </nav>
        <Link href="/passes" className="nav-pass"><Word text="passes" still /></Link>
        <Cord onPull={openPages} />
      </header>
      <div id="content">{children}</div>
      <Entrances />
      <Motion />
      <Footer />
      <dialog
        ref={dialog}
        className="menu"
        aria-label="Menu"
        onClose={() => setOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
        data-lenis-prevent
      >
        <Menu onLeave={() => setOpen(false)} />
      </dialog>
    </OpenPages.Provider>
  );
}

/** The mirror-work cord that hangs from the top of the page. A click, Enter or a pull brings the menu down. */
function Cord({ onPull }: { onPull: () => void }) {
  const start = useRef<number | null>(null);
  const stretch = (cord: HTMLElement, length: number) => cord.style.setProperty("--pull", `${length}px`);
  const release = (cord: HTMLElement) => {
    start.current = null;
    cord.classList.remove("held");
    stretch(cord, 0);
  };
  return (
    <button
      type="button"
      className="cord"
      aria-haspopup="dialog"
      onClick={onPull}
      onPointerDown={(event) => {
        start.current = event.clientY;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.classList.add("held");
        stretch(event.currentTarget, 8);
      }}
      onPointerMove={(event) => {
        if (start.current !== null) stretch(event.currentTarget, Math.min(44, Math.max(8, event.clientY - start.current)));
      }}
      onPointerUp={(event) => {
        // A finger that moves gets no click, so a pull opens the menu here.
        const pulled = start.current !== null && event.clientY - start.current > 10;
        release(event.currentTarget);
        if (pulled) onPull();
      }}
      onPointerCancel={(event) => release(event.currentTarget)}
    >
      <Word text="menu" still />
      <img src="/img/landing/cord.svg" alt="" draggable={false} />
    </button>
  );
}

function Footer() {
  const logos = sponsorTiers.flatMap((tier) => tier.logos);
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-who">
          <Wordmark className="footer-mark" />
          <address>
            {site.startsAt ? site.dates : "Dates revealing soon"}<br /><a href={site.maps} target="_blank" rel="noreferrer">{site.place}</a><br />
            <a href={`mailto:${site.email}`}>{site.email}</a><br />
            <a href={site.instagram} target="_blank" rel="noreferrer">{site.handle}</a>
          </address>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {footerLinks.main.map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}
        </nav>
        <div className="footer-spons">
          {logos.length > 0 ? (
            <ul>{logos.map((item) => <li key={item.name}><img src={item.logo} alt={item.name} loading="lazy" /></li>)}</ul>
          ) : (
            <p>Every big wedding has generous relatives.</p>
          )}
          <Link className="btn btn-gold btn-small" href="/sponsor-us">Sponsor Odyssey</Link>
        </div>
      </div>
      <nav className="footer-small" aria-label="Rules and policies">
        {footerLinks.small.map((page) => <Link key={page.href} href={page.href}>{page.name}</Link>)}
      </nav>
    </footer>
  );
}

/** A link styled as a button that opens the menu instead of a page. */
export function PagesButton({ children, className = "btn btn-line" }: { children: ReactNode; className?: string }) {
  const openPages = useOpenPages();
  return <button type="button" className={className} onClick={openPages}>{children}</button>;
}
