import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";
import { helplines, whileYouWait } from "@/content/help";

export const metadata: Metadata = { title: "Emergency Contacts" };

export default function Emergency() {
  return (
    <Page tint="red" end={2400} sky={2930} mandala={-845} className="calm">
      <Box as="section" at={[0, 0, 1920, 1010]} bg="#a6133a" label="Call 112">
        <Box at={[0, 0, 1920, 140]} bg="#5d1004" />
        <Text as="h1" at={[163, 220, 1200]} size={64} weight={900} tight color="#fff3dc">Someone in danger? Call now.</Text>
        <Text at={[150, 300]} size={560} weight={900} tight color="#fff3dc">112</Text>
        <Text at={[1130, 460, 610]} size={44} weight={800} track={-2} color="#f0a93b">Police, ambulance and fire. One number, free, all day and night.</Text>
        <Button at={[1130, 680, 258, 127]} size={44} bg="#f0a93b" href="tel:112">Call 112</Button>
      </Box>
      <Box as="section" at={[163, 1070, 1594, 330]} bg="#fbe8cf" round={32}>
        <Text as="h2" at={[50, 44]} size={30} weight={700} color="#a6133a" className="nowrap">On campus, call security first</Text>
        <Text at={[50, 90]} size={110} weight={900} tight color="#5d1004" className="nowrap">+91 11 2690 7592</Text>
        <Text at={[50, 225, 1000]} size={30} color="#5d1004">From a campus phone, dial 592. They know the gates and the shortest way to you.</Text>
        <Button at={[1270, 120, 281, 92]} size={32} bg="#5d1004" color="#fbe8cf" href="tel:+911126907592">Call security</Button>
      </Box>
      {helplines.map((line, i) => (
        <Box as="section" key={line.name} at={[163 + i * 538, 1430, 518, 270]} bg={line.bg} round={32}>
          <Text as="h2" at={[40, 40, 460]} size={28} weight={700} color={line.accent}>{line.name}</Text>
          <Text at={[40, 84]} size={line.size} weight={900} tight color={line.ink} className="nowrap">{line.number}</Text>
          <Button at={[40, 180, 115, 69]} bg={i ? "#fbe8cf" : "#5d1004"} color={i ? "#5d1004" : "#fbe8cf"} label={`Call ${line.name}`} href={`tel:${line.tel}`}>Call</Button>
        </Box>
      ))}
      <Title text="while you wait" at={[163, 1788]} size={100} />
      {whileYouWait.map((step, i) => (
        <Box as="section" key={step.title} at={[163 + i * 538, 1930, 518, 220]} bg="#5d1004" round={28}>
          <Text as="h3" at={[36, 32, 440]} size={36} weight={800} color="#fff3dc">{step.title}</Text>
          <Text at={[36, 88, 452]} size={26}>{step.text}</Text>
        </Box>
      ))}
      <Button at={[163, 2190, 388, 81]} size={28} href="/map">Open the campus map</Button>
      <Note at={[560, 2205, 797, 46]}>Add the first aid point and the fest control room number before launch.</Note>
    </Page>
  );
}
