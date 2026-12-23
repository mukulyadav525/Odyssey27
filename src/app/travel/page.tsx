import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, OUTLINE, Text, Title, place } from "@/components/design";
import { routes } from "@/content/getting-here";

export const metadata: Metadata = { title: "Travel Guide" };

const TONES: Record<string, [bg: string, ink: string]> = { gold: ["#f0a93b", "#5d1004"], rani: ["#a6133a", "#fff3dc"], indigo: ["#302849", "#fff3dc"], maroon: ["#5d1004", "#f0a93b"] };
const ROWS = [[600, 290, 64.5], [914, 310, 74.5], [1248, 330, 84.5], [1602, 360, 99.5]];

export default function Travel() {
  return (
    <Page tint="plum" end={2400} sky={2930} mandala={-845} rosettes={[900]} flank="baraat">
      <Title as="h1" write text="travel guide" at={[445, 230.2]} size={190} />
      <Text at={[460, 480, 1000]} size={32} weight={500} align="center">Where is your baraat coming from?</Text>
      {routes.map((route, i) => {
        const [y, h, word] = ROWS[i];
        const [bg, ink] = TONES[route.tone];
        return (
          <Box as="section" key={route.from} at={[163, y, 1594, h]} className="on-sheet" style={{ "--sheet": "#fbe8cf" }} rise>
            <Box at={[0, 0, 560, h]} bg={bg} round={36} /><Box at={[560, 0, 1034, h]} bg="#fbe8cf" round={36} />
            <span className="at tear" style={place([558.5, 40, 0, h - 80])} />
            <Text at={[52, 48]} size={26} weight={700} color={ink} className="ink-text">From</Text>
            <Title text={route.from} at={[48, word]} size={125.4} color={ink} className="ink-text" />
            <Text at={[52, h - 85]} size={30} weight={700} color={ink} className="nowrap ink-text">to IIIT-Delhi, Okhla</Text>
            <Text as="h3" at={[620, 44, 900]} size={40} weight={800} track={-2} color="#5d1004">{route.title}</Text>
            {route.steps.length === 1 ? <Text at={[620, 104, 900]} size={28} color="#5d1004">{route.steps[0]}</Text> : (
              <ol>
                {route.steps.map((step, n) => (
                  <Box as="li" key={step} at={[620, 110 + n * 52, 910, 44]}>
                    <Text as="span" at={[0, 0]} size={32} weight={900} color="#a6133a">{n + 1}</Text>
                    <Text as="span" at={[48, 2, 860]} size={27} color="#5d1004">{step}</Text>
                  </Box>
                ))}
              </ol>
            )}
          </Box>
        );
      })}
      <Box as="section" at={[163, 2010, 1594, 250]} bg="#2a1650" round={32}>
        <Text as="h2" at={[52, 48]} size={46} weight={800} track={-2} color="#fff3dc" className="nowrap">Going home after Nirvana Night</Text>
        <Text at={[54, 118, 900]} size={28}>Check the last metro before the finale starts, and share your cab with someone you know. If you’re stuck, find a volunteer.</Text>
        <Button at={[1010, 90, 269, 81]} size={28} bg="#f0a93b" href="/accommodation">Stay the night</Button>
        <Button at={[1330, 90, 201, 85]} size={28} {...OUTLINE} href="/emergency">Get help</Button>
      </Box>
    </Page>
  );
}
