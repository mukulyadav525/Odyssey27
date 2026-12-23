import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Picture, Text, Title } from "@/components/design";
import { guests } from "@/content/functions";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Special Guests" };

export default function Guests() {
  return (
    <Page tint="red" end={2490} sky={3020} mandala={-800} flank="baraat">
      <Title as="h1" write text="special guests" at={[439, 240.7]} size={165.4} />
      <Text at={[460, 480, 1000]} size={32} weight={500} align="center">The table is set. The names go down as each guest says yes.</Text>
      <Box at={[340, 710, 1240, 1240]} bg="#5d1004" round={620} />
      <Picture at={[480, 850, 480, 960]} src="/img/rosette-red.webp" className="laptop-only" /><Picture at={[960, 850, 480, 960]} src="/img/rosette-red.webp" className="flip laptop-only" />
      <Box at={[745, 1210, 430, 240]} bg="#fbe8cf" round={20}>
        <Title text="be our guest" at={[4.5, 64.8]} size={72.3} color="#5d1004" />
        <Text at={[0, 150, 430]} size={26} weight={700} align="center" color="#a6133a">{site.dates}</Text>
      </Box>
      <ul>
        {guests.map((guest, i) => {
          // Eight places, evenly round the table from the top.
          const turn = (i / guests.length) * 2 * Math.PI;
          const sideways = [0, 497.7, 703.8, 497.7, 0, -497.7, -703.8, -497.7][i] ?? Math.sin(turn) * 703.8;
          const down = [0, 164, 560, 956, 1120, 956, 560, 164][i] ?? 560 - Math.cos(turn) * 560;
          return (
            <Box as="li" key={guest} at={[795 + sideways, 655 + down, 330, 230]} rise>
              <Box at={[50, 0, 230, 230]} bg="#fff3dc" round={115} style={{ boxShadow: "inset 0 0 0 .25rem #f0a93b, 0 0 0 .25rem #f0a93b" }} />
              <Box at={[0, 57, 330, 116]} bg={i ? "#fbe8cf" : "#f0a93b"} round={10} className="place-card">
                <Text as="h2" at={[0, 22, 330]} size={32} weight={800} align="center" color="#5d1004">{guest}</Text>
                <Text at={[0, 66, 330]} size={24} weight={500} align="center" color="#a6133a">To be announced</Text>
              </Box>
            </Box>
          );
        })}
      </ul>
      <Box at={[163, 2130, 1594, 220]} bg="#302849" round={24}>
        <Text as="h2" at={[50, 48]} size={46} weight={800} track={-2} color="#fff3dc" className="nowrap">Know someone who should be at this table?</Text>
        <Text at={[52, 120]} size={28} className="nowrap">Tell the team who you would invite and why.</Text>
        <Button at={[1250, 70, 294, 81]} size={28} bg="#f0a93b" href="/contact">Suggest a guest</Button>
      </Box>
    </Page>
  );
}
