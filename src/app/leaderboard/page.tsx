import type { Metadata } from "next";
import { DemoButton } from "@/components/DemoButton";
import { Page } from "@/components/Page";
import { Box, Button, Note, OUTLINE, Text, Title, Window } from "@/components/design";
import { podium, pointRules, ranks } from "@/content/play";

export const metadata: Metadata = { title: "Leaderboard" };

const points = (value: number) => value.toLocaleString("en-IN");

export default function Leaderboard() {
  return (
    <Page tint="plum" end={2660} sky={3020} mandala={-715} rosettes={[1050]}>
      <Title as="h1" write text="leaderboard" at={[449, 220.2]} size={190} />
      <Text at={[360, 465, 1200]} size={32} weight={500} align="center">Campus ambassadors, ranked by how many friends they drag to the wedding.</Text>
      <Button at={[622, 560, 232, 69]} bg="#f0a93b" pressed>Ambassadors</Button>
      <DemoButton at={[870, 560, 175, 73]} {...OUTLINE} says="College scores start on 30 January.">Colleges</DemoButton>
      <DemoButton at={[1061, 560, 237, 73]} {...OUTLINE} says="Treasure hunt scores start on 30 January.">Treasure hunt</DemoButton>
      {podium.map(({ place, name, score, src, x, y, w, h, stepX, stepY, stepH, color, numeral, numeralY }) => (
        <section key={name} aria-label={`Place ${place}`}>
          <Window at={[x, y, w, h]} src={src} rise />
          <Text as="h2" at={[x, y + h + 6, w]} size={40} weight={800} track={-2} align="center" color="#fff3dc">{name}</Text>
          <Text at={[x, y + h + 62, w]} size={26} weight={500} align="center" color="#f0a93b" className="count">{points(score)} points</Text>
          <Box at={[stepX, stepY, 340, stepH]} bg={color} className="raise" rise />
          <Text at={[stepX + 20, numeralY, 300]} size={numeral} weight={900} tight align="center" color="#5d1004">{place}</Text>
        </section>
      ))}
      <Box as="section" label="Ranks" at={[163, 1500, 1594, 770]} bg="#fbe8cf" round={32}>
        <ol start={4}>
          {ranks.map((rank, i) => (
            <Box as="li" key={rank.name} at={[0, i * 104, 1594, 146]}>
              <Text at={[60, 64, 90]} size={46} weight={900} track={-2} color="#a6133a">{i + 4}</Text>
              <Text at={[180, 68, 500]} size={38} weight={800} color="#5d1004">{rank.name}</Text>
              <Text at={[700, 74, 400]} size={28} weight={500} color="#8a5a48">{rank.from}</Text>
              <Text at={[1180, 66, 354]} size={42} weight={800} track={-2} align="right" color="#5d1004">{points(rank.score)}</Text>
              <Box at={[50, 144, 1494, 2]} bg="#e6cba9" />
            </Box>
          ))}
        </ol>
        <Box at={[30, 590, 1534, 150]} bg="#5d1004" round={24}>
          <Text at={[30, 44, 90]} size={46} weight={900} track={-2} color="#f0a93b">31</Text>
          <Text at={[150, 30]} size={38} weight={800} color="#fff3dc">You</Text>
          <Text at={[150, 82, 600]} size={26} weight={500}>240 points to reach the top 30</Text>
          <Button at={[1240, 38, 244, 76]} size={26} bg="#f0a93b" href="/campus-ambassador">Share my link</Button>
        </Box>
      </Box>
      <Box at={[163, 2320, 1594, 190]} bg="#2a1650" round={28}>
        {pointRules.map((rule, i) => (
          <div key={rule.points}>
            <Text at={[44 + i * 540, 20]} size={52} weight={900} tight color="#f0a93b" className="nowrap">{rule.points} points</Text>
            <Text at={[44 + i * 540, 90, 440]} size={28} weight={500} color="#fff3dc">{rule.text}</Text>
          </div>
        ))}
      </Box>
      <Note at={[163, 2545, 463, 46]}>Sample names, scores and point values.</Note>
    </Page>
  );
}
