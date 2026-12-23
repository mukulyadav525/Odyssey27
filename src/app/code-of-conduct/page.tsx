import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Note, OUTLINE, Text, Title } from "@/components/design";
import { houseRules } from "@/content/help";

export const metadata: Metadata = { title: "Code of Conduct" };

export default function CodeOfConduct() {
  return (
    <Page tint="indigo" end={2582} sky={3112} mandala={-754}>
      <Title as="h1" write text="house rules" at={[359.5, 223.4]} size={230} />
      <Text at={[360, 530, 1200]} size={32} weight={500} align="center">You’re a guest at a wedding. Behave like the family is watching.</Text>
      <ol>
        {houseRules.map((rule, i) => (
          <Box as="li" key={rule.rule} at={[0, 640 + i * 196, 1920, 197]} bg={rule.bg}>
            <Text as="h2" at={[163, rule.y, 1030]} size={64} weight={900} tight color={rule.dark ? "#fff3dc" : "#5d1004"}>{rule.rule}</Text>
            <Text at={[1200, 56, 570]} size={30} weight={500} color={rule.dark ? "#fbe8cf" : "#5d1004"}>{rule.text}</Text>
          </Box>
        ))}
      </ol>
      <Box as="section" at={[163, 2072, 1594, 300]} bg="#2a1650" className="gold-line">
        <Text as="h2" at={[47, 45]} size={54} weight={800} tight color="#fff3dc" className="nowrap">Seen something? Tell us.</Text>
        <Text at={[49, 122, 850]} size={30}>Find any volunteer or call campus security. You can stay anonymous. Breaking these rules can mean leaving the fest without a refund.</Text>
        <Button at={[957, 107, 360, 81]} size={28} bg="#f0a93b" href="/emergency">Emergency numbers</Button>
        <Button at={[1327, 107, 232, 85]} size={28} {...OUTLINE} href="/contact">Write to us</Button>
      </Box>
      <Note at={[163, 2412, 578, 46]}>Draft for the convenors and the institute to review.</Note>
    </Page>
  );
}
