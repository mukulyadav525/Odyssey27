import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Box, Button, Picture, Text, Title, Window } from "@/components/design";
import { about, venue } from "@/content/fest";

export const metadata: Metadata = { title: "About Odyssey" };

export default function About() {
  return (
    <Page tint="red" end={4550} sky={5080} mandala={230} rosettes={[1250]} out={480}>
      <Title as="h1" write text="about odyssey" at={[150, 257]} size={150} />
      <Picture at={[1090, 190, 860, 860]} src="/img/dancer.webp" alt="Painting of a classical dancer in blue and yellow" eager />
      <Text tight at={[163, 500, 900]} size={56} weight={700} color="#fff3dc">{about.lead}</Text>
      <Text at={[163, 710, 820]} size={32}>{about.body}</Text>
      <Button at={[163, 930, 280, 81]} size={28} href="/events">See the events</Button>
      <Button at={[460, 930, 227, 85]} size={28} bg="transparent" color="#fbe8cf" line="#fbe8cf" href="/passes">Get a pass</Button>

      <Box at={[0, 1460, 1920, 3250]} style={{ background: "linear-gradient(#5d100400, #5d1004c7 8%, #5d1004c7 88%, #5d100400)" }} />
      <Box at={[0, 1130, 1920, 330]} bg="#5d1004" />
      {about.numbers.map((item, i) => (
        <Box key={item.label} at={[[163, 803, 1223][i], 1185, 560, 206]} rise>
          <Text tight className="count" at={[0, 0]} size={132} weight={900} color="#f0a93b">{item.value}</Text>
          <Text at={[6, 165, 440]} size={30} weight={500}>{item.label}</Text>
        </Box>
      ))}

      <Title write text="the venue" at={[627.5, 1577]} size={150} />
      <Text at={[460, 1770, 1000]} size={32} weight={500} align="center">Six stops across campus, from the front gate to the last song.</Text>
      <Garland />
      {venue.map((stop, i) => {
        const left = i % 2 === 0;
        return (
          <Box key={stop.name} at={[230, 1920 + i * 400, 1464, 360]} rise>
            <Window at={[left ? 370 : 820, 0, 270, 360]} src={stop.picture} alt="" />
            <Box at={left ? [820, 66.3, 671, 136] : [0, 66.3, 640, 136]} className={left ? "" : "to-right"}><Title as="h3" text={stop.name} size={104.6} /></Box>
            <Text at={[left ? 824 : 0, 195, 640]} size={30} weight={500} align={left ? undefined : "right"}>{stop.text}</Text>
          </Box>
        );
      })}
      <Button at={[760, 4340, 388, 81]} size={28} href="/map">Open the campus map</Button>
    </Page>
  );
}

/** The marigold string that runs from the gate to the last song. */
function Garland() {
  return (
    <svg className="at garland laptop-only" style={{ "--x": 920, "--y": 1900, "--w": 80, "--h": 2400 } as React.CSSProperties} viewBox="0 0 80 2400" aria-hidden>
      {Array.from({ length: 160 }, (_, i) => {
        const y = i * 15 + 6;
        return <circle key={i} cx={40 + Math.sin((y / 400) * Math.PI) * 30} cy={y} r={i % 3 ? 3 : 5} fill={i % 3 ? "#e0701f" : "#f0a93b"} />;
      })}
    </svg>
  );
}
