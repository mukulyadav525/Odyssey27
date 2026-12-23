import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";
import { privacyPromises, privacyRows } from "@/content/help";

export const metadata: Metadata = { title: "Privacy Policy" };

const COLUMNS: [x: number, w: number][] = [[50, 480], [560, 530], [1130, 420]];

export default function Privacy() {
  return (
    <Page tint="plum" end={1910} sky={2440} mandala={-1090} rosettes={[900]} flank="elephants">
      <Title as="h1" write text="privacy" at={[588, 217.6]} size={220} />
      <Text at={[410, 490, 1100]} size={32} weight={500} align="center">What we know about you, why, and how to make us forget.</Text>
      <div role="table" aria-label="What we keep">
        <Box at={[163, 600, 1594, 700]} bg="#fbe8cf" round={32}>
          <div role="row">
            {["What we keep", "Why", "For how long"].map((head, i) => (
              <div role="columnheader" key={head}><Text as="span" at={[COLUMNS[i][0], 44]} size={28} weight={700} color="#a6133a" className="nowrap">{head}</Text></div>
            ))}
          </div>
          {privacyRows.map((row, i) => (
            <div role="row" key={row[0]}>
              <Box at={[50, 106 + i * 116, 1494, 2]} bg="#e6cba9" />
              {row.map((cell, n) => (
                <div role="cell" key={cell}><Text as="span" at={[COLUMNS[n][0], 130 + i * 116, COLUMNS[n][1]]} size={n ? 28 : 30} weight={n ? 400 : 800} color="#5d1004">{cell}</Text></div>
              ))}
            </div>
          ))}
        </Box>
      </div>
      {privacyPromises.map((item, i) => (
        <Box as="section" key={item.title} at={[163 + i * 538, 1330, 518, 330]} bg={item.bg} round={32}>
          <Text as="h2" at={[40, 44, 440]} size={44} weight={800} track={-2} color={item.ink}>{item.title}</Text>
          <Text at={[40, 165, 438]} size={28} weight={500} color={item.ink}>{item.text}</Text>
        </Box>
      ))}
      <Note at={[163, 1710, 960, 46]}>Draft. Needs review by the institute before launch, including any sponsor data sharing.</Note>
      <Button at={[1530, 1700, 230, 81]} size={28} href="/contact">Contact us</Button>
    </Page>
  );
}
