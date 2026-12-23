import type { Metadata } from "next";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, Note, OUTLINE, Picture, Text, Title } from "@/components/design";
import { ambassadorDoes, ambassadorGets } from "@/content/family";

export const metadata: Metadata = { title: "Campus Ambassador" };

export default function CampusAmbassador() {
  return (
    <Page tint="red" end={2070} sky={2600} mandala={-1010} rosettes={[1300]}>
      <Title as="h1" write text="campus ambassador" at={[150, 244.4]} size={180} />
      <Text at={[163, 470, 1100]} size={52} weight={900} tight color="#f0a93b">We’re looking for a good match for your college.</Text>
      <Text at={[163, 640, 700]} size={34}>One person who knows everyone, posts fast and can fill a bus. Send us your biodata.</Text>
      <Button at={[163, 770, 358, 85]} size={28} {...OUTLINE} href="/leaderboard">See the leaderboard</Button>
      <List at={[163, 940, 690, 430]} bg="#5d1004" title="What you do" ink="#fbe8cf" head="#f0a93b" dot="#f0a93b" items={ambassadorDoes} />
      <List at={[163, 1400, 690, 440]} bg="#f0a93b" title="What you get" ink="#5d1004" head="#5d1004" dot="#a6133a" items={ambassadorGets} />
      <Form at={[900, 600, 850, 1250]} className="on-sheet on-cream" label="Your biodata">
        <Picture at={[0, 0, 850, 1250]} src="/img/stamp-edge.svg" className="laptop-only" />
        <Box at={[40, 40, 770, 1170]} className="biodata-line laptop-only" />
        <Title text="biodata" at={[90, 89.7]} size={96} color="#5d1004" />
        <Box at={[560, 90, 200, 267]} bg="#f0c987">
          <Picture at={[0, 0, 200, 267]} src="/img/arch.webp" className="cover-fit" />
          <Text at={[0, 125, 200]} size={22} weight={700} align="center" color="#5d1004">Your photo</Text>
        </Box>
        <Field at={[90, 251, 440, 72]} label="Name" name="name" placeholder="Full name" />
        <Field at={[90, 421, 670, 72]} label="College" name="college" placeholder="Your college" />
        <Field at={[90, 571, 325, 72]} label="Year and course" name="year" placeholder="2nd year, B.Tech" />
        <Field at={[435, 571, 325, 72]} label="Instagram" name="instagram" placeholder="@handle" />
        <Field at={[90, 721, 670, 72]} label="Societies you’re part of" name="societies" placeholder="Dance, debate, the canteen" />
        <Field at={[90, 871, 670, 130]} label="Why should we say yes?" name="why" type="textarea" placeholder="Tell us in two lines" />
        <Button at={[90, 1050, 329, 87]} size={30} bg="#5d1004" color="#fbe8cf" type="submit">Send my biodata</Button>
        <Text at={[465, 1072, 340]} size={26} weight={500} color="#8a5a48">Applications open soon.</Text>
      </Form>
      <Note at={[163, 1900, 643, 46]}>Rewards are proposed. The team needs to confirm them.</Note>
    </Page>
  );
}

function List({ at, bg, title, ink, head, dot, items }: { at: [number, number, number, number]; bg: string; title: string; ink: string; head: string; dot: string; items: string[] }) {
  return (
    <Box as="section" at={at} bg={bg} round={32} rise>
      <Text as="h2" at={[44, 40]} size={44} weight={800} track={-2} color={head} className="nowrap">{title}</Text>
      <ul>
        {items.map((item, i) => (
          <li key={item}>
            <Box at={[44, 132 + i * 66, 14, 14]} bg={dot} round={7} />
            <Text at={[80, 120 + i * 66, 580]} size={30} weight={500} color={ink}>{item}</Text>
          </li>
        ))}
      </ul>
    </Box>
  );
}
