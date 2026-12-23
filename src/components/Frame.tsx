"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { mainNav, rooms, site } from "@/content/site";
import { Box, Button, Picture, Text, Title, type At } from "./design";
import { useOpenPages } from "./Shell";
import { Wordmark } from "./Wordmark";

const WORDS_AT = [495.5, 725.5, 914.8, 1079.8, 1224.3, 1430];
const COLUMNS_AT = [600, 812, 1024, 1236, 1448, 1676];

/** The menu. Home shows it without the wordmark, because the wordmark is the title there. */
export function Menu({ home = false, onClose }: { home?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const openPages = useOpenPages();
  return (
    <header className="menu">
      {!onClose && <a className="skip" href="#content">Skip to the page</a>}
      {!home && <Link href="/" className="at menu-mark" style={{ "--x": 80, "--y": 30, "--w": 200, "--h": 67 } as React.CSSProperties} aria-label="Odyssey home"><Wordmark /></Link>}
      <Button at={[298, 36, 160, 54]} size={20} bg="#302849" color="#fbe8cf" line="#fbe8cf" onClick={onClose ?? openPages} className="menu-all"><CardIcon /> {onClose ? "Close" : "All pages"}</Button>
      <nav aria-label="Main" className="menu-words">
        {mainNav.map((item, i) => (
          <Link key={item.href} href={item.href} aria-label={item.label} aria-current={pathname === item.href ? "page" : undefined} className="at menu-word" style={{ "--x": WORDS_AT[i], "--y": 37, "--w": "initial", "--h": 65 } as React.CSSProperties}>
            <Title as="span" text={item.word} size={50} />
          </Link>
        ))}
      </nav>
      <Button at={[1616.8, 32, 223, 72]} href="/passes" className="menu-passes"><Title as="span" text="passes" size={50} color="#5d1004" /></Button>
    </header>
  );
}

export function CardIcon() {
  return (
    <svg className="card-icon" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 6.500V21M12 6.500C9.500 4.200 6.500 3.500 3 3.800v14.400c3.500-.3 6.500.4 9 2.800M12 6.500c2.500-2.300 5.500-3 9-2.700v14.400c-3.500-.3-6.500.4-9 2.800" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <Picture at={[-6, 0, 1931, 529]} src="/img/roofs.webp" className="roofs" />
      <Box at={[0, 515, 1920, 595]} className="footer-ground" />
      <Picture at={[0, 490, 1920, 92]} src="/img/swirl.webp" className="swirl" />
      <Box at={[120, 650, 430, 145]} className="footer-mark"><Wordmark /></Box>
      <Text as="address" at={[120, 822, 430]} size={22} color="#e5d6f2">{site.dates}<br />{site.place}</Text>
      <Text at={[120, 908, 430]} size={22} weight={500} color="#fbe8cf" className="footer-contact">
        <a href={`mailto:${site.email}`}>{site.email}</a><br />
        <a href={site.instagram} target="_blank" rel="noreferrer">{site.handle}</a>
      </Text>
      {rooms.map((room, i) => (
        <Box as="nav" key={room.name} at={[COLUMNS_AT[i], 650] as At} label={room.name} className="footer-column">
          <Text as="h2" at={[0, 0]} size={20} line={134} weight={700} color="#f0a93b">{room.name}</Text>
          {room.pages.map((page, n) => (
            <Text key={page.href} at={[0, 42 + n * 38]} size={20} line={134} weight={500} color="#fbe8cf"><Link href={page.href}>{page.footer ?? page.name}</Link></Text>
          ))}
        </Box>
      ))}
    </footer>
  );
}
