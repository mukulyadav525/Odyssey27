import type { Metadata } from "next";
import { LogoStamp } from "@/components/LogoStamp";
import { Page } from "@/components/Page";
import { Box, Button, Text, Title } from "@/components/design";
import { sponsorTiers } from "@/content/family";

export const metadata: Metadata = { title: "Sponsors" };

export default function Sponsors() {
  return (
    <Page tint="plum" end={2920} sky={3460} mandala={-1030} rosettes={[900]} out={480} flank="elephants">
      <Title as="h1" write text="sponsors" at={[553.5, 196]} size={200} />
      <Text at={[460, 456, 1000]} size={32} line={130} weight={500} align="center">The families who make this wedding possible.</Text>
      {sponsorTiers.map(({ tier, titleAt, size, x, y, step, frames, logos }) => (
        <section key={tier} aria-label={`${tier} sponsors`}>
          <Title text={tier} at={titleAt} size={size} />
          <ul>
            {Array.from({ length: Math.max(frames, logos.length) }, (_, i) => <LogoStamp key={i} size={tier} x={x + i * step} y={y} sponsor={logos[i]} />)}
          </ul>
        </section>
      ))}
      <Box as="section" at={[163, 2470, 1594, 330]} bg="#fbe8cf" round={54}>
        <Title text="partners" at={[60, 20]} size={120} color="#5d1004" />
        <Text at={[60, 176, 880]} size={27} line={140} color="#5d1004">Put your brand in front of students from across Delhi on 30 and 31 January 2027. Our sponsorship team, Parth Kumar and Ayush Kumar, will share the brochure.</Text>
        <Button at={[1159, 120, 375, 81]} size={30} bg="#5d1004" color="#fbe8cf" href="/contact">Ask for the brochure</Button>
      </Box>
    </Page>
  );
}
