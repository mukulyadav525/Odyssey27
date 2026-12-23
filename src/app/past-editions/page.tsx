import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Picture, Text, Title, type At } from "@/components/design";
import { growth, pastPhotos } from "@/content/fest";

export const metadata: Metadata = { title: "Past Editions" };

const PHOTOS_AT: At[] = [[-60, 640, 470, 640], [430, 640, 520, 400], [970, 640, 470, 640], [1460, 640, 520, 400]];

// Name, x, y, size. The names are set to fill the wall, so a longer name needs a new size.
const WALL: [name: string, x: number, y: number, size: number, red?: boolean][] = [
  ["Shankar-Ehsaan-Loy", 181, 1650, 164, true],
  ["Jubin Nautiyal", 257, 1838.4, 122], ["Zakir Khan", 1097, 1838.4, 122, true],
  ["Salim-Sulaiman", 130, 1980.6, 118, true], ["Hardy Sandhu", 1038.1, 1980.6, 118],
  ["Guru Randhawa", 218, 2119.2, 112], ["Bhuvan Bam", 1078, 2119.2, 112, true],
  ["The Local Train", 249, 2250.4, 112, true], ["Akhil", 1051, 2250.4, 112], ["Kr$na", 1376, 2250.4, 112, true],
  ["Ravi Gupta", 234, 2381.6, 122], ["Prateek Kuhad", 892, 2381.6, 122, true],
];

export default function PastEditions() {
  return (
    <Page tint="plum" end={3484} sky={4014} mandala={-303}>
      <Title as="h1" write text="past editions" at={[371, 221.8]} size={210} />
      <Text at={[460, 500, 1000]} size={32} weight={500} align="center">The guest list so far.</Text>
      {pastPhotos.map((photo, i) => <Picture key={photo.src} at={PHOTOS_AT[i]} src={photo.src} alt={photo.alt} className="cover-fit round-8" eager />)}
      <Text tight at={[440, 1070]} size={120} weight={900} color="#f0a93b" className="count">40,000+</Text>
      <Text at={[446, 1200, 480]} size={30} weight={500}>people at Odyssey 2024</Text>
      <Text tight at={[1470, 1078]} size={108} weight={900} color="#f0a93b" className="count">3,000+</Text>
      <Text at={[1476, 1200, 400]} size={30} weight={500}>dance and drama participants on record</Text>

      <Box at={[0, 1400, 1920, 1213.8]} bg="#fbe8cf" />
      <div className="on-sheet on-cream">
      <Title write text="they were here" at={[537.5, 1479.6]} size={120} color="#5d1004" />
      <ul>
        {WALL.map(([name, x, y, size, red]) => (
          <li key={name}><Text tight as="span" rise at={[x, y]} size={size} weight={900} color={red ? "#a6133a" : "#5d1004"} className="nowrap">{name}</Text></li>
        ))}
      </ul>
      </div>

      <Title write text="how it grew" at={[163, 2723.4]} size={120} />
      <Box at={[163, 2941.8, 1594, 4]} bg="#f0a93b" className="rule grow" />
      {growth.map((step, i) => (
        <Box key={step.year} at={[163 + i * 540, 2929.8, 440, 290]} rise>
          <Box at={[0, 0, 28, 28]} bg="#f0a93b" round={14} className="dot" />
          <Text tight as="h3" at={[0, 54]} size={84} weight={900} color="#fff3dc">{step.year}</Text>
          <Text at={[0, 164, 440]} size={30} weight={500}>{step.text}</Text>
        </Box>
      ))}
      <Button at={[163, 3273.8, 388, 81]} size={28} href="/aftermovies">Watch the aftermovies</Button>
      <Button at={[560, 3273.8, 308, 85]} size={28} bg="transparent" color="#fbe8cf" line="#fbe8cf" href="/gallery">Open the gallery</Button>
    </Page>
  );
}
