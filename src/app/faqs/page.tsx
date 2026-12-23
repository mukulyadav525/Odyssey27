import type { Metadata } from "next";
import { FaqList } from "@/components/FaqList";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";

export const metadata: Metadata = { title: "FAQs" };

export default function Faqs() {
  return (
    <Page tint="indigo" end={2170} sky={2700} mandala={-960} rosettes={[1000]} flank="elephants">
      <Title as="h1" write text="faqs" at={[724, 210.8]} size={260} />
      <Text at={[460, 540, 1000]} size={32} weight={500} align="center">The questions your aunty will ask, answered before she does.</Text>
      <FaqList />
      <Box as="section" at={[163, 1390, 330, 566]} bg="#f0a93b" round={28}>
        <Text as="h2" at={[36, 40, 270]} size={46} weight={800} track={-2} color="#5d1004">Still have a question?</Text>
        <Text at={[36, 215, 270]} size={28} weight={500} color="#5d1004">Write to the team. A real person reads it.</Text>
        <Button at={[36, 460, 159, 76]} size={26} bg="#5d1004" color="#fbe8cf" href="/contact">Ask us</Button>
      </Box>
      <Note at={[520, 1995, 750, 46]}>Remaining answers depend on pass and entry rules from the team.</Note>
    </Page>
  );
}
