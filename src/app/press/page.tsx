import type { Metadata } from "next";
import { CopyButton, LogoDownload } from "@/components/PressKit";
import { Page } from "@/components/Page";
import { Wordmark } from "@/components/Wordmark";
import { Box, Button, Picture, Text, Title, place } from "@/components/design";
import { pressColours, pressParagraph } from "@/content/family";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Media & Press" };

export default function Press() {
  return (
    <Page tint="plum" end={2530} sky={3060} mandala={-780} rosettes={[1500]}>
      <Title as="h1" write text="media and press" at={[150, 254.9]} size={155} />
      <Text at={[163, 470, 900]} size={46} weight={800} track={-2} color="#f0a93b">Everything you need to write about us, and a pass to come see it.</Text>
      <Text at={[163, 610, 820]} size={32}>Student journalists, bloggers, photographers and newsrooms are welcome. Ask for a press pass and we’ll get back to you before the fest.</Text>
      <Button at={[163, 780, 387, 87]} size={30} bg="#f0a93b" href="/contact">Request a press pass</Button>
      <Box at={[1230, 250, 440, 805]} className="press-pass keep">
        <svg className="at" style={place([90, -260, 260, 486])} viewBox="0 0 260 486" fill="none" overflow="visible" aria-hidden>
          <path d="M0 0 115 450M260 0 145 450" stroke="#a6133a" strokeWidth="34" />
          <rect x="100" y="436" width="60" height="50" rx="10" fill="#f0a93b" />
        </svg>
        <Box at={[0, 215, 440, 590]} bg="#fbe8cf" round={28} className="clip">
          <Box at={[0, 0, 440, 140]} bg="#a6133a" />
          <Title as="span" text="press" at={[97.5, 19.7]} size={96} />
          <Box at={[125, 170, 190, 253]} className="clip">
            <Picture at={[-200, 91, 590, 162]} src="/img/roofs.webp" />
            <Picture at={[0, 0, 190, 253]} src="/img/arch.webp" className="cover-fit" />
          </Box>
          <Text at={[0, 440, 440]} size={40} weight={800} track={-2} align="center" color="#5d1004">Your name</Text>
          <Text at={[0, 492, 440]} size={26} weight={500} align="center" color="#8a5a48">Your publication</Text>
          <Text at={[0, 535, 440]} size={22} weight={700} align="center" color="#a6133a">{site.dates}</Text>
        </Box>
      </Box>
      <Box as="section" at={[163, 1110, 1594, 330]} bg="#5d1004" round={32}>
        <Text as="h2" at={[50, 42]} size={26} weight={700} color="#f0a93b" className="nowrap">Odyssey in one paragraph</Text>
        <Text at={[50, 90, 1300]} size={36} weight={500} color="#fff3dc">{pressParagraph}</Text>
        <CopyButton text={pressParagraph} />
      </Box>
      <Title text="the press kit" at={[163, 1523.8]} size={110} />
      <Box as="section" at={[163, 1670, 780, 470]} bg="#fbe8cf" round={28}>
        <div className="at" style={place([110, 110, 560, 188.3], { color: "#5d1004" })}><Wordmark /></div>
        <Text as="h3" at={[36, 372]} size={34} weight={800} color="#5d1004" className="nowrap">The logo</Text>
        <Text at={[36, 418]} size={24} weight={500} color="#8a5a48" className="nowrap">SVG and PNG, light and dark</Text>
        <LogoDownload />
      </Box>
      <Box as="section" at={[961, 1670, 796, 470]} bg="#2a1650" round={28} className="clip">
        {["past1", "past2", "past4"].map((name, i) => <Picture key={name} at={[i * 266, 0, 264, 340]} src={`/img/${name}.webp`} alt="Odyssey in a past year" className="cover-fit" />)}
        <Text as="h3" at={[36, 366]} size={34} weight={800} color="#fff3dc">Photos</Text>
        <Text at={[36, 412]} size={24} weight={500} className="nowrap">Credit Odyssey, IIIT-Delhi</Text>
        <Button at={[530, 374, 220, 69]} href="/gallery">Open gallery</Button>
      </Box>
      <Box as="ul" label="Colours" at={[163, 2158, 1594, 200]} bg="#fbe8cf" round={28} className="clip">
        {pressColours.map((colour, i) => (
          <Box as="li" key={colour} at={[i * 266, 0, 266, 200]} bg={colour}>
            <Text at={[28, 146]} size={24} weight={700} color={i === 2 || i === 3 ? "#5d1004" : "#fbe8cf"}>{colour}</Text>
          </Box>
        ))}
      </Box>
    </Page>
  );
}
