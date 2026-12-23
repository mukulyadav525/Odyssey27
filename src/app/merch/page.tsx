import type { Metadata } from "next";
import { DemoButton } from "@/components/DemoButton";
import { Page } from "@/components/Page";
import { Box, Note, Picture, Tag, Text, Title, Window } from "@/components/design";

export const metadata: Metadata = { title: "Merchandise" };

const INK = "#5d1004", CREAM = "#fff3dc";

export default function Merchandise() {
  return (
    <Page tint="red" end={2610} sky={3140} mandala={-740} rosettes={[1500]}>
      <Box as="section" at={[0, 0, 1920, 1180]} bg="#f0a93b" label="Baraati tee">
        <Box at={[0, 0, 1920, 140]} bg={INK} />
        <Title as="h1" write text="merchandise" at={[153, 287.8]} size={148} color={INK} />
        <Text as="h2" at={[163, 500, 820]} size={84} weight={900} tight color={INK}>Dress code: baraati</Text>
        <Text at={[163, 700, 760]} size={34} weight={500} color={INK}>The official Odyssey’27 collection. Drawn by the design team, worn by the whole family.</Text>
        <DemoButton at={[163, 850, 268, 87]} size={30} bg={INK} color="#fbe8cf" says="The shop opens once prices are announced.">Shop the tee</DemoButton>
        <Tag at={[450, 866, 302, 49]} size={24} bg="#fbe8cf">Price to be announced</Tag>
        <Picture at={[1040, 300, 760, 800]} src="/img/tee.svg" alt="Maroon tee" eager />
        <Window at={[1300, 520, 240, 320]} src="/img/dance.webp" alt="A dancer in an arched window" />
        <Title as="span" text="baraati" at={[1299.5, 878.1]} size={76} color="#f0a93b" />
      </Box>
      <Title text="the collection" at={[163, 1259.6]} size={120} />
      <Item at={[163, 1430, 520, 640]} bg="#302849" name="Hoodie" text="For the 6 am shuttle">
        <Picture at={[60, 50, 400, 420]} src="/img/hoodie.svg" />
        <Title as="span" text="shaadi" at={[167, 202.3]} size={66} color={INK} />
      </Item>
      <Item at={[703, 1430, 520, 640]} bg="#fbe8cf" color={INK} name="Tote" text="Fits one laptop, nine samosas">
        <Picture at={[95, 45, 330, 430]} src="/img/tote.svg" />
        <Title as="span" text="shagun" at={[128.5, 295.6]} size={82} color="#f0a93b" />
      </Item>
      <Item at={[1243, 1430, 514, 310]} bg="#a6133a" name="Cap" text="Not a safa, but close">
        <Picture at={[235, 40, 250, 160]} src="/img/cap.svg" />
      </Item>
      <Item at={[1243, 1760, 514, 310]} bg="#d98a94" color={INK} name="Stickers" text="Six in a pack">
        <Box at={[170, 36, 130, 130]} bg="#f0a93b" className="sticker" />
        <Title as="span" text="o" at={[212.5, 48.4]} size={80} color={INK} />
        <Box at={[275, 86, 130, 130]} bg="#a6133a" className="sticker" />
        <Title as="span" text="d" at={[316, 98.4]} size={80} />
        <Box at={[380, 36, 130, 130]} bg="#302849" className="sticker" />
        <Title as="span" text="y" at={[420, 48.4]} size={80} />
      </Item>
      <Box as="article" at={[163, 2090, 1594, 300]} bg={INK} round={28} rise>
        <Picture at={[534, 0, 1060, 300]} src="/img/dots.svg" />
        <Text as="h3" at={[32, 130]} size={60} weight={800} tight color={CREAM} className="nowrap">Bandhani scarf</Text>
        <Text at={[33, 208]} size={24} weight={500} color={CREAM} className="nowrap">Also a table cover</Text>
      </Box>
      <Note at={[163, 2440, 771, 46]}>Proposed range. Products, prices and sizes need the team’s sign-off.</Note>
    </Page>
  );
}

function Item({ at, bg, color = CREAM, name, text, children }: { at: [number, number, number, number]; bg: string; color?: string; name: string; text: string; children: React.ReactNode }) {
  return (
    <Box as="article" at={at} bg={bg} round={28} className="clip tilt" rise>
      {children}
      <Text as="h3" at={[32, at[3] - 112]} size={40} weight={800} track={-2} color={color}>{name}</Text>
      <Text at={[33, at[3] - 58]} size={24} weight={500} color={color} className="nowrap">{text}</Text>
    </Box>
  );
}
