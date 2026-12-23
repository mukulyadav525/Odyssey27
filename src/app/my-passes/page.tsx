import type { Metadata } from "next";
import { DemoButton } from "@/components/DemoButton";
import { Page } from "@/components/Page";
import { Box, Picture, Text, Title, place } from "@/components/design";
import { Wordmark } from "@/components/Wordmark";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "My Passes" };

const FACTS: [string, string, number, number][] = [["Guest", "Your name", 60, 400], ["College", "Your college", 480, 400], ["Dates", site.dates, 60, 492], ["Pass number", "Sample", 480, 492]];
const SAMPLE = "This is a sample pass. Real passes will be saved and emailed from here once sales open.";

export default function MyPasses() {
  return (
    <Page tint="red" end={1500} sky={2232} mandala={-1210} rosettes={[800]} out={480} flank="elephants">
      <Title as="h1" write text="my pass" at={[601, 196]} size={200} />
      <Text at={[460, 482, 1000]} size={32} line={130} weight={500} align="center">You are on the guest list. Show this at the gate.</Text>
      <Box at={[263, 580, 960, 620]} bg="#fbe8cf" round={54} className="from-left">
        <span className="at" style={place([60, 60, 300, 100.9], { color: "#5d1004" })}><Wordmark /></span>
        <Title text="shaadi" at={[60, 180]} size={150} color="#5d1004" />
        {FACTS.map(([label, value, x, y]) => (
          <Box key={label} at={[x, y, 400, 70]}>
            <Text as="div" at={[0, 0]} size={22} line={130} weight={700} color="#a6133a">{label}</Text>
            <Text as="div" at={[0, 30]} size={30} line={130} weight={500} color="#5d1004" className="nowrap">{value}</Text>
          </Box>
        ))}
      </Box>
      <Box at={[1225, 580, 432, 620]} bg="#fbe8cf" round={54} className="from-right">
        <Box at={[66, 70, 300, 300]} bg="#fff" round={20} className="scan"><Picture at={[18, 18, 264, 264]} src="/img/sample-code.svg" alt="Sample code. It does not scan." /></Box>
        <Text at={[0, 388, 432]} size={26} line={130} weight={500} align="center" color="#5d1004">Sample code</Text>
        <Text at={[0, 430, 432]} size={24} line={130} align="center" color="#5d1004">One entry per code</Text>
      </Box>
      <span className="at perforation" style={place([1221.5, 630, 0, 520])} />
      <DemoButton at={[668.5, 1260, 285, 81]} size={30} says={SAMPLE}>Save to phone</DemoButton>
      <DemoButton at={[973.5, 1260, 278, 83]} size={30} bg="#5d1004" color="#fbe8cf" line="#f2b48c" says={SAMPLE}>Email it to me</DemoButton>
    </Page>
  );
}
