import type { Metadata } from "next";
import Link from "next/link";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, Picture, Tag, Text, Title, place } from "@/components/design";
import { announcements } from "@/content/fest";

export const metadata: Metadata = { title: "Announcements" };

// Tag widths from the design.
const TAGS: Record<string, number> = { Team: 76, Campus: 102, Artists: 88, Passes: 89 };

export default function Announcements() {
  const { pinned, items } = announcements;
  return (
    <Page tint="red" end={1870} sky={2400} mandala={-1110} rosettes={[700]}>
      <Title as="h1" write text="announcements" at={[150, 240.2]} size={190} />
      <Text at={[170, 470, 900]} size={32} weight={500}>Everything we announce, newest first.</Text>
      <Box as="article" at={[163, 570, 900, 900]} className="on-sheet" style={{ "--sheet": "#fbe8cf" }} rise>
        <Picture at={[0, 0, 900, 900]} src="/img/letter.svg" className="laptop-only" />
        <Box at={[40, 40, 820, 820]} bg="#a6133a" /><Box at={[54, 54, 792, 792]} bg="#fbe8cf" />
        <Box at={[90, 90, 720, 330]} className="clip"><Picture at={[-25, 119, 770, 211]} src="/img/roofs.webp" /></Box>
        <Tag at={[110, 110, 100, 42]} size={20}>Pinned</Tag>
        <Text tight as="h2" at={[90, 450, 720]} size={56} weight={800} color="#5d1004">{pinned.title}</Text>
        <Text at={[90, 592, 700]} size={30} color="#5d1004">{pinned.text}</Text>
        <Button at={[90, 755, 293, 76]} size={26} bg="#5d1004" color="#fbe8cf" href="/schedule">See the schedule</Button>
      </Box>
      {items.map((item, i) => (
        <Link key={item.title} href={item.href} className="at news" style={place([1100, 570 + i * 232, 657, 204])} data-rise>
          <Tag at={[32, 28, TAGS[item.kind] ?? 90, 37]} size={18}>{item.kind}</Tag>
          <Text as="h3" at={[32, 76, 600]} size={36} weight={800} color="#fff3dc">{item.title}</Text>
          <Text at={[32, 130, 600]} size={26}>{item.text}</Text>
        </Link>
      ))}
      <Form at={[163, 1540, 1594, 190]} className="night-card" label="Announcements by email">
        <Text as="h2" at={[50, 42]} size={46} weight={800} track={-2} color="#fff3dc" className="nowrap">Get the big ones by email</Text>
        <Text at={[52, 108]} size={28} className="nowrap">Artist reveals, pass sales and schedule changes. Nothing else.</Text>
        <Field at={[910, 55, 400, 80]} label="Email address" hideLabel name="email" type="email" placeholder="you@example.com" className="field-pill" />
        <Button at={[1330, 57, 204, 76]} size={26} bg="#f0a93b" type="submit">Subscribe</Button>
      </Form>
    </Page>
  );
}
