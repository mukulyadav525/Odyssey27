import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Text, Title } from "@/components/design";
import { ownIdeas, reach, roles } from "@/content/family";

export const metadata: Metadata = { title: "Sponsorship Opportunities" };

export default function Sponsorship() {
  return (
    <Page tint="indigo" end={2600} sky={3130} mandala={-745}>
      <Title as="h1" write text="pay for the wedding" at={[112, 240.2]} size={190} />
      <Text at={[460, 470, 1000]} size={36} weight={500} align="center">Your brand, on the biggest guest list in Delhi.</Text>
      {reach.map((item, i) => (
        <div key={item.label}>
          <Text at={[163 + i * 405, 590, 400]} size={86} weight={900} tight color="#f0a93b" className="nowrap count">{item.value}</Text>
          <Text at={[163 + i * 405, 695, 380]} size={28} weight={500}>{item.label}</Text>
        </div>
      ))}
      <Title text="choose your role" at={[163, 849.6]} size={120} />
      {roles.map((role, i) => (
        <Box as="article" key={role.name} at={[163 + i * 322, 1830 - role.height, 306, role.height]} className="on-sheet raise" style={{ "--sheet": role.bg }} rise>
          <svg className="photo-frame" viewBox={`0 0 306 ${role.height}`} fill={role.bg} stroke={role.line} aria-hidden>
            <path d={`M0 ${role.height}V110C14 104 26 92 28 76 52 78 72 66 80 46 104 48 134 34 153 0 172 34 202 48 226 46 234 66 254 78 278 76 280 92 292 104 306 110V${role.height}Z`} />
          </svg>
          <Text as="h3" at={[28, 120, 270]} size={44} weight={800} track={-2} color={role.ink} style={{ fontWeight: 900 }}>{role.name}</Text>
          <Text at={[28, 178, 250]} size={24} weight={700} color={role.accent}>{role.role}</Text>
          <Text at={[28, 225, 256]} size={24} weight={500} color={role.ink}>{role.text}</Text>
        </Box>
      ))}
      <Box at={[163, 1830, 1594, 14]} bg="#f0a93b" round={7} />
      <Box as="section" at={[163, 1910, 1594, 330]} bg="#fbe8cf" round={32}>
        <Text as="h2" at={[50, 44]} size={46} weight={800} track={-2} color="#5d1004" className="nowrap">Or bring something nobody else has</Text>
        {ownIdeas.map((idea, i) => (
          <div key={idea.title}>
            <Text as="h3" at={[50 + i * 510, 140, 460]} size={32} weight={800} color="#a6133a">{idea.title}</Text>
            <Text at={[50 + i * 510, 190, 440]} size={28} color="#5d1004">{idea.text}</Text>
          </div>
        ))}
      </Box>
      <Box as="section" at={[163, 2270, 1594, 190]} bg="#f0a93b" round={32}>
        <Text as="h2" at={[50, 62]} size={54} weight={900} tight color="#5d1004" className="nowrap">Want the full proposal?</Text>
        <Button at={[800, 55, 320, 87]} size={30} bg="#5d1004" color="#fbe8cf" href="/contact">Ask for the deck</Button>
        <Button at={[1160, 55, 379, 91]} size={30} bg="transparent" line="#5d1004" href="/sponsors">See who’s already in</Button>
      </Box>
    </Page>
  );
}
