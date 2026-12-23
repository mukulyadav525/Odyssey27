import type { Metadata } from "next";
import { Envelope } from "@/components/Envelope";
import { Page } from "@/components/Page";
import { Box, Button, Picture, Text, Title } from "@/components/design";
import { clues } from "@/content/functions";

export const metadata: Metadata = { title: "Artist Lineup" };

export default function Artists() {
  return (
    <Page tint="indigo" end={3080} sky={3610} mandala={-505}>
      <Box at={[0, 0, 1920, 1500]} bg="#000" className="under-menu">
        <Picture at={[0, 0, 1920, 1500]} src="/img/past4.webp" className="cover-fit" eager />
        <Box at={[0, 0, 1920, 1500]} style={{ background: "linear-gradient(transparent 46.7%, rgb(0 0 0 / .88)), #2a030873" }} />
      </Box>
      <Title as="h1" write text="nirvana night" at={[264, 239.2]} size={240} />
      <Text tight as="h2" at={[160, 560, 1600]} size={150} weight={900} align="center" color="#f0a93b">Who walks out last?</Text>
      <Text at={[510, 750, 900]} size={36} weight={500} align="center" color="#fff3dc">One star artist closes the wedding. The name stays sealed until the reveal.</Text>
      {clues.map((clue, i) => <Envelope key={clue.title} at={[420 + i * 370, 960, 340, 230]} seal={clue.seal} title={clue.title} />)}
      <Button at={[760, 1270, 409, 92]} size={32} bg="#f0a93b" href="/announcements">Tell me when it drops</Button>

      <Box at={[0, 1500, 1920, 860]} bg="#fbe8cf">
        <Picture at={[1130, 80, 520, 700]} src="/img/music.webp" className="cover-fit round-20" />
        <Title write text="classical night" at={[163, 167]} size={150} color="#5d1004" />
        <Text at={[163, 380, 820]} size={46} weight={800} track={-2} color="#a6133a">The quiet one. Sit on the floor, close your eyes and let the raga do the work.</Text>
        <Text at={[163, 560, 800]} size={30} color="#5d1004">An evening of Indian and international classical music, with stars of the form and artists who keep folk traditions alive. Artists to be announced.</Text>
        <Button at={[163, 700, 313, 81]} size={28} bg="#5d1004" color="#fbe8cf" href="/schedule">See the schedule</Button>
      </Box>

      <Title write text="the stage so far" at={[163, 2509.6]} size={120} />
      <Text at={[163, 2680, 1200]} size={46} weight={700} track={-2} color="#fff3dc">Shankar-Ehsaan-Loy, Jubin Nautiyal, Zakir Khan, Hardy Sandhu, Guru Randhawa, Prateek Kuhad and more have closed Odyssey before.</Text>
      <Button at={[163, 2890, 255, 81]} size={28} href="/past-editions">Past editions</Button>
    </Page>
  );
}
