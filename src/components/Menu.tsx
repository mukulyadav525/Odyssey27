import Link from "next/link";
import { mainNav, rooms } from "@/content/site";
import { Word } from "./Word";

/** The menu that the cord pulls down: the main pages large, then every page by section. */
export function Menu({ onLeave }: { onLeave: () => void }) {
  return (
    <div className="menu-sheet">
      <button type="button" className="dialog-close" onClick={onLeave} aria-label="Close the menu">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
      </button>
      <nav className="menu-main" aria-label="Main pages">
        <Link href="/passes" onClick={onLeave}><Word text="passes" still /></Link>
        {mainNav.map((item) => (
          <Link key={item.href} href={item.href} onClick={onLeave}><Word text={item.label ?? item.word} still /></Link>
        ))}
      </nav>
      <div className="menu-rooms">
        {rooms.map((room) => (
          <nav key={room.name} aria-label={room.name}>
            <h2>{room.name}</h2>
            {room.pages.map((page) => <Link key={page.href} href={page.href} onClick={onLeave}>{page.name}</Link>)}
          </nav>
        ))}
      </div>
    </div>
  );
}
