import type { Metadata } from "next";
import { Give } from "@/components/Give";
import { Page } from "@/components/Page";
import { Box, Picture, Text, Title, place } from "@/components/design";
import { giveElse } from "@/content/family";

export const metadata: Metadata = { title: "Shagun" };

export default function Shagun() {
  return (
    <Page tint="red" end={2020} sky={2900} mandala={-1200} rosettes={[860]} out={480} flank="elephants">
      <Title as="h1" write text="donate" at={[658.5, 196]} size={200} />
      <Text at={[460, 456, 1000]} size={32} line={140} weight={500} align="center">Every wedding has a shagun envelope. This one goes to people who need it.</Text>
      <Box at={[163, 600, 720, 640]} bg="#a6133a" round={54} className="clip keep">
        <svg className="at lid" style={place([0, 0, 720, 332])} viewBox="0 0 720 332" aria-hidden><path d="M0 0H720L360 330Z" fill="#c22a4b" stroke="#f0a93b" strokeWidth="3" /></svg>
        <Picture at={[200, 150, 160, 319.7]} src="/img/rosette-red.webp" className="round-left" />
        <Picture at={[359.8, 150, 160, 319.7]} src="/img/rosette-red.webp" className="flip round-left" />
        <Title as="span" text="shagun" at={[168.6, 470]} size={120} />
      </Box>
      <Give />
      <span className="at perforation" style={place([881.5, 650, 0, 540])} />
      <Text as="h2" at={[163, 1330]} size={52} line={130} weight={700} className="nowrap">Or give something else</Text>
      {giveElse.map((item, i) => (
        <Box as="article" key={item.name} at={[163 + i * 542, 1430, 510, 430]} bg="#fbe8cf" round={54} rise>
          <Title as="h3" text={item.name} at={[44, 16]} size={110} color="#5d1004" />
          <Text at={[44, 176, 430]} size={28} line={142} color="#5d1004">{item.text}</Text>
          <Text at={[44, 346]} size={24} line={130} weight={700} color="#a6133a" className="nowrap">Date to be announced</Text>
        </Box>
      ))}
    </Page>
  );
}
