"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { site } from "@/content/site";
import { Motion } from "./Motion";
import { PagesCard } from "./PagesCard";

const OpenPages = createContext<() => void>(() => {});
const Tell = createContext<(message: string) => void>(() => {});

/** Opens the pop-up card that lists every page. */
export const useOpenPages = () => useContext(OpenPages);
/** Shows a short message at the bottom of the window. */
export const useTell = () => useContext(Tell);

export const NOT_CONNECTED = `Demo only: this is not connected yet, so nothing was sent or saved. To reach the team now, write to ${site.email}.`;

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<{ text: string; id: number } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // Close the card after moving to another page.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
    document.documentElement.classList.toggle("locked", open);
  }, [open]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 7000);
    return () => clearTimeout(timer);
  }, [message]);

  const openPages = useCallback(() => setOpen(true), []);
  const tell = useCallback((text: string) => setMessage({ text, id: Date.now() }), []);

  return (
    <OpenPages.Provider value={openPages}>
      <Tell.Provider value={tell}>
        {children}
        <Motion />
        <dialog ref={dialog} className="pages-dialog" aria-label="All pages" onClose={() => setOpen(false)}>
          {open && <PagesCard onLeave={() => setOpen(false)} />}
        </dialog>
        <div className="toast-place" role="status">{message && <p key={message.id} className="toast">{message.text}</p>}</div>
      </Tell.Provider>
    </OpenPages.Provider>
  );
}
