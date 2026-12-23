import type { Metadata } from "next";
import Link from "next/link";
import { DemoButton } from "@/components/DemoButton";
import { Page } from "@/components/Page";
import { Box, Crop, Picture, Text, Title, place } from "@/components/design";
import { passes, passSteps } from "@/content/getting-here";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Passes" };

const TITLES = [[65.7, 120], [41.7, 120], [90.6, 120]];

export default function Passes() {
  return (
    <Page tint="red" end={2200} sky={2920} mandala={-1120} rosettes={[900]} out={480} flank="elephants">
      <Title as="h1" write text="passes" at={[657.5, 196]} size={200} />
      <Text at={[560, 452, 800]} size={30} line={140} weight={500} align="center">One pass opens the gates for the whole wedding. Pick the guest you are.</Text>
      {passes.map((pass, i) => (
        <Box as="article" key={pass.slug} at={[163 + i * 542, 580, 510, 1050]} className="on-sheet tilt" style={{ "--sheet": "#fbe8cf" }} rise>
          <Box at={[0, 0, 510, 720]} bg="#fbe8cf" round={54} /><Box at={[0, 722, 510, 328]} bg="#fbe8cf" round={54} />
          <Box at={[28, 28, 454, 330]} round={36} className="pass-art">
            {i === 0 && <Picture at={[48, 40, 362.3, 283.5]} src="/img/elephant.webp" className="flip" />}
            {i === 1 && <Crop at={[0, 0, 454, 330]} src="/img/folk.webp" crop={[0.283, 0.36, 0.433, 0.56]} />}
            {i === 2 && <Picture at={[72, 6, 310, 310]} src="/img/dancer.webp" />}
          </Box>
          <Title text={pass.name} at={[TITLES[i][0], 352]} size={TITLES[i][1]} color="#5d1004" />
          <Text at={[40, 520, 430]} size={26} line={130} weight={700} align="center" color="#a6133a">{pass.days}</Text>
          <Text at={[40, 566, 430]} size={25} line={145} align="center" color="#5d1004" className="lines">{pass.text}</Text>
          <span className="at perforation-across" style={place([50, 719, 410, 0])} />
          <Text at={[0, 772, 510]} size={30} line={130} weight={700} align="center" color="#5d1004">{pass.price}</Text>
          <Text at={[0, 818, 510]} size={24} line={130} align="center" color="#5d1004">{site.dates}</Text>
          <DemoButton at={[127.8, 890, 254.4, 75.2]} size={28} bg="#5d1004" color="#fbe8cf" says="Passes are not on sale yet. Prices and sale dates will be on Announcements first.">Get this pass</DemoButton>
        </Box>
      ))}
      <Text as="h2" at={[163, 1720]} size={52} line={130} weight={700} className="nowrap">Three steps to the gate</Text>
      <ol>
        {passSteps.map((step, i) => (
          <Box as="li" key={step.title} at={[163 + i * 542, 1810, 510, 230]} round={40} className="step from-left" rise>
            <Text as="span" at={[36, 32]} size={64} line={130} weight={700} color="#f0a93b">{i + 1}</Text>
            <Text as="h3" at={[110, 36, 370]} size={32} line={130} weight={700}>{step.title}</Text>
            <Text at={[110, 86, 360]} size={26} line={140}>{step.text}</Text>
          </Box>
        ))}
      </ol>
      <Text at={[163, 2090]} size={28} line={130} weight={500} className="nowrap"><Link href="/accommodation">Coming from outside Delhi? See accommodation</Link></Text>
      <Text at={[1517, 2090]} size={28} line={130} weight={500} className="nowrap"><Link href="/refunds">Terms and refunds</Link></Text>
    </Page>
  );
}
