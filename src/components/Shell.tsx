"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { footerGroups, mainNav, site } from "@/content/site";
import { prefersStill } from "@/lib/hooks";
import { Entrances } from "./Entrances";
import { Motion } from "./Motion";
import { PetalCord } from "./home/PetalCord";
import { PopupCard } from "./PopupCard";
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
      else if ((document.querySelector(".hero")?.getBoundingClientRect().bottom ?? 0) > innerHeight) setNavState("shown");
      else if (y - last > 6) setNavState("hidden");
      else if (last - y > 6 && !document.querySelector(".cord")?.getClientRects().length) setNavState("shown");
      last = y;
    };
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
  const showNav = useCallback(() => setNavState("shown"), []);

  return (
    <OpenPages.Provider value={openPages}>
      <a className="skip" href="#content">Skip to the page</a>
      <header className={`nav nav-${navState}${pathname === "/" ? " nav-home" : ""}`}>
        <Link href="/" className="nav-mark" aria-label="Odyssey home"><img src="/img/odyssey-logo.webp" alt="" width="797" height="851" /></Link>
        <button type="button" className="nav-all" onClick={openPages}>
          Menu
        </button>
        <nav aria-label="Main">
          {mainNav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>
              {item.word}
            </Link>
          ))}
        </nav>
        <Link href="/passes" className="nav-pass">Passes</Link>
        {pathname === "/" && (
          <>
            <PetalCord side="left" onUse={showNav} />
            <PetalCord side="right" onUse={showNav} />
          </>
        )}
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

/** The footer groups start folded on a phone. Without scripts they are simply open. */
function closeOnPhone(group: HTMLDetailsElement | null) {
  if (group && matchMedia("(max-width: 860px)").matches) group.open = false;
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
        {footerGroups.map((group) => (
          <details key={group.name} ref={closeOnPhone} open>
            <summary>{group.name}</summary>
            {group.links.map((link) => <Link key={link.href} href={link.href}>{link.name}</Link>)}
          </details>
        ))}
      </div>
      <PagesButton>All pages</PagesButton>
    </footer>
  );
}

/** A link styled as a button that opens the pop-up card instead of a page. */
export function PagesButton({ children, className = "btn btn-line" }: { children: ReactNode; className?: string }) {
  const openPages = useOpenPages();
  return <button type="button" className={className} onClick={openPages}>{children}</button>;
}
