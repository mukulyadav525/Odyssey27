import Link from "next/link";
import { Entrances } from "@/components/Entrances";
import { Menu, Footer } from "@/components/Frame";
import { Petals } from "@/components/Petals";
import { StepInside } from "@/components/StepInside";
import { Box, Button, Picture, Text, Title, Window, place } from "@/components/design";
import { Flank } from "@/components/Page";
import { Wordmark } from "@/components/Wordmark";
import "./home.css";

const doors = [
  { word: "art", x: 80, y: 3810, label: [181, 4260] },
  { word: "music", x: 436, y: 3770, label: [484, 4220] },
  { word: "dance", x: 792, y: 3740, label: [836, 4190] },
  { word: "food", x: 1148, y: 3770, label: [1225, 4220] },
  { word: "games", x: 1504, y: 3810, label: [1534, 4260] },
] as const;

export default function Home() {
  return (
    <div className="page home">
      <main id="content" className="content" style={{ "--end": 5750 } as React.CSSProperties}>
        <Box as="section" at={[0, 0, 1920, 1092]} className="hero keep">
          <Picture at={[0, 0, 1920, 977]} src="/img/home-sky.webp" className="hero-sky" eager />
          <h1 className="at hero-title" style={place([394, 236, 1140, 384])}><Wordmark gradient /></h1>
          <Picture at={[-6, 551, 1931, 529]} src="/img/roofs.webp" className="roofs" eager />
          <Flank kind="elephants" y={834} />
          <Petals />
        </Box>
        <Picture at={[0, 1053, 1920, 828]} src="/img/home-mirror.webp" className="mirror laptop-only" eager />
        <Picture at={[1416, 1073, 368, 835]} src="/img/home-panel.webp" className="hard laptop-only" />
        <Box at={[0, 2168, 1920, 1108]} bg="#fad4b5" />
        <Picture at={[0, 2168, 1920, 1108]} src="/img/home-pink.webp" className="hard laptop-only" />
        <Picture at={[0, 1045, 1920, 92]} src="/img/swirl.webp" className="swirl laptop-only" eager />

        <Title text="about odyssey" at={[64, 1190]} size={128} write className="about-title" />
        <Text at={[69, 1584, 1122]} size={32} line={134} color="#5d1004" className="typewriter">
          Odyssey is IIIT-Delhi’s annual cultural festival and one of the most prominent cultural celebrations in Delhi. It has always showcased immense talent and zeal, with events across dance, music, fashion, theatre and many more genres. Previous editions were graced by artists and celebrities like Shankar-Ehsaan-Loy, Salim-Sulaiman, Jubin Nautiyal, Zakir Khan, Hardy Sandhu, Ravi Gupta, Local Train, Akhil, Bhuvan Bam, Guru Randhawa and Kr$na. In 2027, Odyssey returns as Band Baaja Odyssey, the biggest wedding of the season: a festival styled as a grand Indian wedding, with over 50 engaging events and a star-studded Reception night.
        </Text>
        <div data-rise className="at" style={place([1114, 1244, 848, 848])}><img className="dancer" src="/img/dancer.webp" alt="" /></div>
        <Picture at={[1723.5, 2043, 196.5, 279.5]} src="/img/umbrella.webp" className="laptop-only" />
        <Picture at={[0, 2043, 196.5, 279.5]} src="/img/umbrella.webp" className="flip laptop-only" />

        <Title text="past editions" at={[598, 2186]} size={128} color="#4a0713" write className="past-title" />
        {[157, 571, 985, 1399].map((x, i) => (
          <Picture key={x} at={[x, 2397, 365, 650]} src={`/img/past${i + 1}.webp`} alt="Odyssey, a past edition" className="photo" />
        ))}
        <div className="home-night">
        <svg className="at ridge laptop-only" style={place([-53.5, 3188, 2022, 2836.5])} viewBox="0 0 2022 2836.5" aria-hidden>
          <defs>
            <linearGradient id="ridge" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1644" y2="3040">
              <stop offset="0" stopColor="#2e1443" /><stop offset="1" stopColor="#8374b9" />
            </linearGradient>
          </defs>
          <path fill="url(#ridge)" d="M158.5 0L0 50V2836.500H2022V50L1908 0L1744.500 89.500L1675 50H1407.500L1328 89.500L1172 35L1088 89.500L1002 46H945L931.500 50H708.500L525.500 50L337 89.500L158.500 0Z" />
        </svg>
        <Picture at={[65, 2849, 1778, 482]} src="/img/band.webp" className="band keep" />

        <Title text="events" at={[646, 3412]} size={200} write />
        <div className="doors">
        {doors.map((door) => (
          <Box key={door.word} at={[door.x, door.y, 336, 575]} rise className={`door keep door-${door.word}`}>
            <Link href={`/competitions#${door.word}`} className="door-link">
              <Window at={[0, 0, 336, 448]} src={`/img/${door.word}.webp`} />
              <Title as="h3" text={door.word} at={[door.label[0] - door.x, door.label[1] - door.y]} size={96} />
            </Link>
          </Box>
        ))}
        </div>
        <Button at={[809.5, 4440, 301, 90]} size={32} color="#302849" href="/events">See all events</Button>

        <StepInside />
        </div>
      </main>
      <Menu home />
      <Footer />
      <Entrances />
    </div>
  );
}
