import type { Metadata } from "next";
import { DemoButton } from "@/components/DemoButton";
import { Page } from "@/components/Page";
import { Box, Button, Note, Picture, Tag, Text, Title } from "@/components/design";
import { live } from "@/content/play";

export const metadata: Metadata = { title: "Live Updates" };

export default function Live() {
  return (
    <Page tint="indigo" end={2250} sky={2780} mandala={-920} rosettes={[1500]}>
      <Title as="h1" write text="live updates" at={[150, 230.2]} size={190} />
      <Tag at={[1480, 270, 118, 71]} size={34} bg="#a6133a" color="#fff3dc" className="live-dot">Live</Tag>
      <Text at={[1480, 350, 300]} size={28} weight={500}>{live.clock}</Text>
      <Box as="section" label="On now" at={[163, 480, 1594, 620]} bg="#000" round={32} className="clip">
        <Picture at={[0, 0, 1594, 620]} src="/img/past2.webp" className="cover-fit" eager />
        <Box at={[0, 0, 1594, 620]} bg="#2a030859" />
        <Box at={[0, 150, 1594, 470]} className="film-fade" />
        <Text at={[60, 60]} size={36} weight={700} color="#f0a93b" className="nowrap">{live.now.where}</Text>
        <Title text={live.now.title} at={[56, 173.4]} size={230} />
        <Text at={[60, 460, 800]} size={34} weight={500} color="#fff3dc">{live.now.text}</Text>
        <Button at={[1290, 500, 276, 81]} size={28} bg="#f0a93b" href="/map">Walk me there</Button>
        <Box at={[0, 608, 1594, 12]} bg="#fbe8cf" />
        <Box at={[0, 608, 660, 12]} bg="#f0a93b" className="grow" rise />
      </Box>
      <Box as="ul" label="Latest updates" at={[163, 1130, 1040, 900]} bg="#fbe8cf" round={32}>
        {live.feed.map((item, i) => (
          <Box as="li" key={item.time} at={[0, i * 168, 1040, 200]}>
            <Text as="time" at={[48, 58, 150]} size={46} weight={900} track={-2} color={item.urgent ? "#a6133a" : "#5d1004"}>{item.time}</Text>
            <Text as="h3" at={[220, 54, 740]} size={34} weight={800} color={item.urgent ? "#a6133a" : "#5d1004"}>{item.kind}</Text>
            <Text at={[220, 104, 780]} size={28} color="#5d1004">{item.text}</Text>
            {i < live.feed.length - 1 && <Box at={[48, 198, 944, 2]} bg="#e6cba9" />}
          </Box>
        ))}
      </Box>
      <Box as="section" at={[1233, 1130, 524, 560]} bg="#2a1650" round={32}>
        <Text as="h2" at={[40, 36]} size={40} weight={800} track={-2} color="#fff3dc" className="nowrap">How busy is it?</Text>
        {live.crowd.map((item, i) => (
          <Box key={item.place} at={[40, 120 + i * 104, 444, 62]}>
            <Text as="h3" at={[0, 0]} size={26} weight={700} className="nowrap">{item.place}</Text>
            <Text at={[244, 0, 200]} size={26} weight={500} align="right" color="#f0a93b">{item.word}</Text>
            <Box at={[0, 46, 444, 16]} bg="#fbe8cf" round={8} />
            <Box at={[0, 46, item.level * 4.44, 16]} bg={item.level > 80 ? "#e8476a" : "#f0a93b"} round={8} className="grow" rise />
          </Box>
        ))}
      </Box>
      <Box as="section" at={[1233, 1720, 524, 310]} bg="#f0a93b" round={32}>
        <Text as="h2" at={[40, 36]} size={40} weight={800} track={-2} color="#5d1004" className="nowrap">Don’t keep refreshing</Text>
        <Text at={[40, 96, 440]} size={28} weight={500} color="#5d1004">Get a ping when your events move, start or fill up.</Text>
        <DemoButton at={[40, 205, 248, 76]} size={26} bg="#5d1004" color="#fbe8cf" says="Alerts are not connected yet. They will open before the fest.">Turn on alerts</DemoButton>
      </Box>
      <Note at={[163, 2080, 454, 46]}>Sample feed. It goes live on 30 January.</Note>
    </Page>
  );
}
