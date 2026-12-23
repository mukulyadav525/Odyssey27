import type { Metadata } from "next";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, Note, OUTLINE, Picture, Tag, Text, Title } from "@/components/design";
import { hunt } from "@/content/play";

export const metadata: Metadata = { title: "Treasure Hunt" };

const COLOURS = { found: "#5d1004", now: "#f0a93b", locked: "#d0ad7d" };

export default function TreasureHunt() {
  return (
    <Page tint="indigo" end={2190} sky={2720} mandala={-950} rosettes={[1500]}>
      <Title as="h1" write text="treasure hunt" at={[150, 241.8]} size={210} />
      <Text at={[163, 480, 900]} size={72} weight={900} tight color="#f0a93b">Someone stole the groom’s shoes.</Text>
      <Text at={[163, 660, 760]} size={32}>It’s the oldest game at any Indian wedding, played across the whole campus. Follow six clues, find the shoes, claim the ransom.</Text>
      <Button at={[163, 850, 274, 87]} size={30} bg="#f0a93b" href="#hunt">Start hunting</Button>
      <Button at={[462, 850, 294, 91]} size={30} {...OUTLINE} href="/code-of-conduct">Read the rules</Button>
      <Picture at={[1140, 475, 630, 430]} className="juti" src="/img/juti.svg" alt="The stolen shoe" eager />
      <Box as="section" id="hunt" label="Hunt map" at={[163, 1060, 1000, 900]} bg="#e9cfa3" round={32} className="clip keep">
        <Picture at={[-200, 676.4, 1400, 383.6]} src="/img/roofs.webp" style={{ opacity: 0.18 }} />
        <Picture at={[0, 0, 1000, 900]} className="trail" src="/img/trail.svg" />
        <ol>
          {hunt.stops.map((stop, i) => (
            <li key={i}>
              <Box at={[stop.x, stop.y, 84, 84]} bg={COLOURS[stop.state]} className="stop" style={{ "--n": i }}>
                {stop.state === "found" ? <svg viewBox="0 0 32 22" aria-label="Found"><path d="M0 11 11 22 32 0" /></svg> : i + 1}
              </Box>
              <Text as="span" at={[stop.labelX, stop.labelY, 180]} size={24} weight={700} align="center" color="#5d1004">{stop.name}</Text>
            </li>
          ))}
        </ol>
      </Box>
      <Form at={[1187, 1060, 570, 900]} className="sheet-32" label="Clue 3 of 6" done="The hunt opens on 30 January. This clue is only a sample.">
        <Tag at={[44, 48, 149, 46]} size={22} bg="#a6133a" color="#fff3dc">Clue 3 of 6</Tag>
        <Text as="h2" at={[44, 130, 482]} size={44} weight={800} track={-2} color="#5d1004">{hunt.clue}</Text>
        <Text at={[44, 450, 482]} size={26} weight={500} color="#8a5a48">Hint opens in 10 minutes</Text>
        <Field at={[44, 556, 482, 72]} label="Code you found" name="code" placeholder="Four letters" />
        <Button at={[44, 670, 262, 81]} size={28} bg="#5d1004" color="#fbe8cf" type="submit">Unlock clue 4</Button>
        <Text at={[44, 780, 482]} size={26} color="#5d1004">Two teams are ahead of you.</Text>
      </Form>
      <Note at={[163, 1990, 580, 46]}>Sample clue and progress. Prizes to be announced.</Note>
      <Button at={[1430, 1985, 332, 76]} size={26} href="/leaderboard">See the leaderboard</Button>
    </Page>
  );
}
