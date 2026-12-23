import type { Room } from "@/content/site";

const PICTURES: Partial<Record<Room["stand"], { src: string; w: number; h: number }>> = {
  elephant: { src: "/img/elephant.webp", w: 330, h: 258 },
  dancer: { src: "/img/dancer.webp", w: 300, h: 295 },
  baraat: { src: "/img/baraat.webp", w: 420, h: 283 },
};

/** The paper figure that stands on the floor of a pop-up card room. */
export function Stand({ name }: { name: Room["stand"] }) {
  const picture = PICTURES[name];
  if (picture) return <img className={`stand ${name === "dancer" ? "" : "flip"}`} src={picture.src} alt="" draggable={false} style={{ width: `${picture.w / 16}rem`, height: `${picture.h / 16}rem` }} />;
  if (name === "juti") return <img className="stand stand-plain" src="/img/juti.svg" alt="" draggable={false} style={{ width: "23.6rem", height: "15rem" }} />;
  if (name === "dholak") return <span className="stand stand-window"><img src="/img/music.webp" alt="" draggable={false} /></span>;
  return (
    <svg className="stand stand-plain" viewBox="0 0 69 81" aria-hidden style={{ width: "13rem", height: "15.3rem" }}>
      <circle cx="34.2" cy="7.2" r="5.400" fill="none" stroke="#b9743f" strokeWidth="3" />
      <path transform="translate(3 12)" d="M31.200 0C51 1.200 52.200 25.200 55.800 40.800L63 50.400H0L7.200 40.800C10.800 25.200 12 1.200 31.200 0Z" fill="#f0a93b" />
      <path d="M12 48H57" stroke="#a6133a" strokeWidth="3" />
      <path d="M16.800 36H52.200" stroke="#5d1004" strokeWidth="1.800" strokeDasharray=".1 4" strokeLinecap="round" />
      <circle cx="34.200" cy="69.600" r="7.800" fill="#b9743f" />
    </svg>
  );
}
