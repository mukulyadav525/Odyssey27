"use client";

import { useRef } from "react";
import Link from "next/link";
import { venue } from "@/content/fest";
import { useScrollProgress } from "@/lib/hooks";
import { Heading } from "@/components/Heading";
import { Name } from "@/components/Name";
import { Arch } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import styles from "./VenueWalk.module.css";

const routePath = "M72 4 C72 55 53 66 53 118 S90 177 90 238 S54 297 54 358 S89 419 89 478 S55 540 55 599 S72 654 72 716";

function FloralSpray({ right = false }: { right?: boolean }) {
  return (
    <svg className={right ? `${styles.spray} ${styles.sprayRight}` : styles.spray} viewBox="0 0 112 140" aria-hidden="true">
      <g fill="none" stroke="var(--gold)" strokeLinecap="round">
        <path d="M101 125C67 112 39 95 24 62M88 118C57 99 63 52 50 22M67 108C51 97 30 111 14 93" strokeWidth="1.8" />
        <path d="M48 88C34 86 31 75 30 70M64 85C79 67 75 58 69 51M49 103C37 98 36 93 36 89" strokeWidth="1.35" />
      </g>
      <g fill="var(--brown)" stroke="var(--sand)" strokeWidth=".9">
        <path d="M39 90Q19 86 17 72Q34 73 39 90ZM55 78Q42 70 44 57Q56 65 55 78ZM64 86Q67 69 80 64Q81 78 64 86ZM46 100Q28 102 19 94Q37 92 46 100Z" />
        <path d="M74 107Q77 96 91 91Q90 103 74 107ZM51 47Q35 45 31 33Q46 35 51 47ZM62 57Q66 45 77 43Q75 54 62 57Z" />
      </g>
      <g transform="translate(22 58) rotate(-18)">
        <path d="M0 14C-6 12-21 6-20-4c0-4 4-6 7-6 0-7 9-9 13-5 5-5 12-2 13 4 8-1 11 5 8 11C19 8 9 12 0 14Z" fill="var(--rani)" stroke="var(--sand)" strokeWidth="1.2" />
        <path d="M-13-8C-13 3-5 11 0 14M12-9C12 0 6 9 0 14M0-12C-4-4-3 4 0 11" fill="none" stroke="var(--pink)" strokeWidth="1.15" />
        <path d="M-6 2Q0-4 6 2Q4 7 0 9Q-4 7-6 2Z" fill="var(--gold)" />
      </g>
      <g transform="translate(49 22) scale(.76) rotate(14)">
        <path d="M0 17C-5 14-10 10-16 4c-5-4-6-11-1-13 2-1 5 0 6 1-2-7 5-11 10-7 4-6 12-3 12 3 7-1 13 5 10 11C19 8 9 15 0 17Z" fill="var(--gold)" stroke="var(--ivory)" strokeWidth="1.1" />
        <path d="M0 14Q-9 8-10-7M0 14Q10 8 12-5M0 11Q-3 1 0-8" fill="none" stroke="var(--brown)" strokeWidth="1.25" />
        <path d="M-5 1 0-3 5 1 0 7Z" fill="var(--ivory)" />
      </g>
      <g transform="translate(72 66) scale(.49) rotate(38)">
        <path d="M0 17C-8 10-17 9-17 2c0-4 4-7 9-6-1-4 3-8 8-6 3-4 9-2 10 3 5-1 10 2 9 7C18 7 8 12 0 17Z" fill="var(--pink)" stroke="var(--sand)" strokeWidth="1.65" />
        <path d="M-9-3Q-7 8 0 14Q8 7 10-5M0-7V12" fill="none" stroke="var(--ink)" strokeWidth="1.3" />
      </g>
      <g transform="translate(13 92) scale(.64) rotate(-20)">
        <path d="M0 16C-9 13-22 5-20-3c1-5 4-6 9-6-2-5 4-10 10-6 5-5 11-2 13 4 5-1 10 3 10 8C21 5 11 12 0 16Z" fill="var(--sand)" stroke="var(--ivory)" strokeWidth="1.4" />
        <path d="M-12-5Q-8 8 0 13Q9 7 12-7M0-8V13" fill="none" stroke="var(--brown)" strokeWidth="1.15" />
      </g>
    </svg>
  );
}

function Petal({ index }: { index: number }) {
  return (
    <svg className={styles.petal} data-petal={index} viewBox="0 0 22 24" aria-hidden="true">
      <path d="M10.9 21.5C8 17.5 2.7 16.9 2 11.2 1.8 9.2 3 8 3 6.1 3.1 2.9 7.2 2.3 9.3 4 11.5.9 15.6 2.1 16.8 4.9c2.2.2 3.4 2.2 3.1 4.5-.8 6.5-5.5 7-9 12.1Z" fill="currentColor" stroke="var(--sand)" strokeWidth=".7" />
      <path d="M11 21.2C9.9 16.9 5.9 12.2 6.4 7.4 9.8 9 11.9 13.3 11 21.2Z" fill="var(--ink)" opacity=".25" />
      <path d="M11 19.5C12.9 15.8 14.4 11.8 14.1 6.2M10.1 13.5C8.5 11.3 7.9 9.5 8 7.9" fill="none" stroke="var(--ivory)" strokeLinecap="round" strokeWidth=".6" opacity=".75" />
    </svg>
  );
}

export function VenueWalk() {
  const path = useRef<SVGPathElement>(null);
  const procession = useRef<HTMLDivElement>(null);
  const pathLength = useRef(0);
  const route = useScrollProgress<HTMLDivElement>((_, element) => {
    if (!path.current || !procession.current) return;
    const bounds = element.getBoundingClientRect();
    if (!bounds.height || bounds.top > innerHeight || bounds.bottom < 0) return;
    pathLength.current ||= path.current.getTotalLength();
    const progress = Math.max(.04, Math.min(.96, (innerHeight * .51 - bounds.top) / bounds.height));
    const point = path.current.getPointAtLength(pathLength.current * progress);
    const horizontal = (point.x / 144 - .5) * procession.current.offsetWidth;
    const vertical = point.y / 720 * bounds.height;
    procession.current.style.transform = `translate3d(${horizontal}px, ${vertical}px, 0)`;
  });

  return (
    <section className={styles.venue} aria-label="The venue">
      <div className="wrap">
        <header className={styles.intro}>
          <Heading text="the venue" />
          <p>Six stops across campus, from the front gate to the last song.</p>
        </header>
        <div className={styles.route} ref={route}>
          <div className={styles.aisle} aria-hidden="true">
            <svg className={styles.track} viewBox="0 0 144 720" preserveAspectRatio="none">
              <defs>
                <pattern id="venue-runner-weave" width="12" height="6" patternUnits="userSpaceOnUse">
                  <path d="M0 3 6 0l6 3-6 3Z" fill="none" stroke="var(--gold)" strokeWidth=".27" opacity=".3" />
                </pattern>
              </defs>
              <path d={routePath} className={styles.rail} />
              <path d={routePath} className={styles.runner} />
              <path d={routePath} className={styles.weave} ref={path} />
            </svg>
            <div className={styles.procession} ref={procession}>
              <img src="/img/baraat.webp" alt="" width="1000" height="673" />
            </div>
          </div>
          <ol className={styles.stops}>
            {venue.map((stop) => (
              <li key={stop.name} className={styles.stop}>
                <Reveal className={styles.stopContent}>
                  <div className={styles.copy}>
                    <h3><Name text={stop.name} /></h3>
                    <p>{stop.text}</p>
                  </div>
                  <Arch src={stop.picture} className={styles.artwork} tone="maroon" />
                  <div className={styles.flowers} aria-hidden="true">
                    <FloralSpray />
                    <FloralSpray right />
                    {[0, 1, 2, 3].map((index) => <Petal key={index} index={index} />)}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.map}>
          <Link className="btn btn-cream" href="/map">Open the campus map</Link>
        </div>
      </div>
    </section>
  );
}
