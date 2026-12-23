import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Note, Text, Title } from "@/components/design";
import { WorkshopPanels } from "@/components/WorkshopPanels";
import { workshopSteps } from "@/content/functions";

export const metadata: Metadata = { title: "Workshops" };

export default function Workshops() {
  return (
    <Page tint="plum" end={2180} sky={2710} mandala={-955} rosettes={[650]}>
      <Title as="h1" write text="workshops" at={[426.5, 217.6]} size={220} />
      <Text at={[460, 500, 1000]} size={32} weight={500} align="center">Learn something you can show off by the evening.</Text>
      <WorkshopPanels />
      <Title write text="how it works" at={[163, 1603.8]} size={110} />
      <ol>
        {workshopSteps.map((step, i) => (
          <Box as="li" key={step.title} at={[163 + i * 540, 1770, 490, 175]} rise>
            <Box at={[0, 0, 490, 5]} bg="#f0a93b" />
            <Text as="h3" at={[0, 30]} size={44} weight={800} track={-2} color="#fff3dc" className="nowrap">{step.title}</Text>
            <Text at={[0, 95, 450]} size={28} weight={500}>{step.text}</Text>
          </Box>
        ))}
      </ol>
      <Note at={[163, 2010, 757, 46]}>Proposed workshops. The team still has to confirm hosts and times.</Note>
    </Page>
  );
}
