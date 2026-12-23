import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Note, Tag, Text, Title } from "@/components/design";
import { refundSteps, refunds } from "@/content/help";

export const metadata: Metadata = { title: "Refund Policy" };

export default function Refunds() {
  return (
    <Page tint="red" end={1960} sky={2490} mandala={-1065} rosettes={[900]} flank="elephants">
      <Title as="h1" write text="refunds" at={[585, 217.6]} size={220} />
      <Text at={[410, 490, 1100]} size={32} weight={500} align="center">Weddings get called off. Here’s what happens to your money.</Text>
      {refunds.map((item, i) => {
        const dark = item.bg === "#5d1004";
        return (
          <Box as="section" key={item.title} at={[163 + (i % 2) * 807, 600 + Math.floor(i / 2) * 380, 787, 360]} bg={item.bg} round={32}>
            <Text as="h2" at={[48, 44, 720]} size={52} weight={900} tight color={dark ? "#fff3dc" : "#5d1004"}>{item.title}</Text>
            <Text at={[48, 125, 670]} size={32} weight={500} color={dark ? "#fff3dc" : "#5d1004"}>{item.text}</Text>
            <Tag at={[48, 270, item.tagWidth, 49]} size={24} bg={dark ? "#f0a93b" : "#5d1004"} color={dark ? "#5d1004" : "#fbe8cf"}>{item.rule}</Tag>
          </Box>
        );
      })}
      <Box as="section" at={[163, 1380, 1594, 360]} bg="#2a1650" round={32}>
        <Text as="h2" at={[50, 44]} size={48} weight={800} tight color="#f0a93b" className="nowrap">How to ask</Text>
        <ol>
          {refundSteps.map((step, i) => (
            <li key={step}>
              <Text as="span" at={[50 + i * 510, 130, 60]} size={72} weight={900} tight color="#f0a93b">{i + 1}</Text>
              <Text at={[120 + i * 510, 142, 380]} size={30} weight={500}>{step}</Text>
            </li>
          ))}
        </ol>
        <Button at={[50, 250, 281, 76]} size={26} href="/my-passes">Go to My Passes</Button>
      </Box>
      <Note at={[163, 1790, 645, 46]}>Draft. The treasurer needs to set the dates and amounts.</Note>
    </Page>
  );
}
