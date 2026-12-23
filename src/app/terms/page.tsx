import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Text, Title } from "@/components/design";
import { terms } from "@/content/help";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Terms() {
  return (
    <Page tint="indigo" end={1520} sky={2232} mandala={-1200} rosettes={[800]} out={480} flank="elephants">
      <Title as="h1" write text="terms" at={[693.5, 196]} size={200} />
      <Text at={[460, 456, 1000]} size={32} line={130} weight={500} align="center">The rules for passes, payments and refunds.</Text>
      {terms.map((item, i) => (
        <Box as="section" key={item.title} at={[363, 570 + i * 190, 1194, 170]} className="outline-card">
          <Text as="h2" at={[48.5, 32.5]} size={34} line={130} weight={700} color="#f0a93b" className="nowrap">{item.title}</Text>
          <Text at={[48.5, 90.5, 1100]} size={27} line={130}>{item.text}</Text>
        </Box>
      ))}
    </Page>
  );
}
