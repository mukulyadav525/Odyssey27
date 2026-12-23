import type { Metadata } from "next";
import Link from "next/link";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, fit, Text, Title, Window, place } from "@/components/design";
import { about, categories, days, events, picture, rupees, type FestEvent } from "@/content/events";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => events.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return events.find((event) => event.slug === slug) as FestEvent;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const event = await find(params);
  return { title: event.name, description: event.line };
}

const tba = "To be announced";

export default async function EventPage({ params }: Props) {
  const event = await find(params);
  const name = event.name.toLowerCase();
  const text = about(event);
  const twice = event.sessions.length > 1;
  const category = categories.find((item) => item.kind === event.kind);
  const dancers = event.kind === "Dance and drama" && event.slug.includes("dance");

  // Longer descriptions and events on both days push the rest of the page down by whole lines.
  const more = Math.max(0, Math.ceil(text.length / 54) - 4) * 46.4;
  const tall = twice ? 150 : 110;
  const down = more + (tall - 110);
  const when = event.sessions.map(({ day, from, to }) => `${days[day - 1].short}, ${from} to ${to}`);
  const where = [...new Set(event.sessions.map((session) => session.venue))];
  const facts: [string, string[]][] = [
    ["Day", when], ["Venue", where],
    ["Group size", [event.group ?? tba]], ["Prizes", [event.prize ? `${rupees(event.prize)} pool` : "No prize pool"]],
  ];
  return (
    <Page tint="indigo" end={2160 + down} sky={2800 + down} mandala={-1080} rosettes={[760]} out={480}>
      <Text as="div" at={[860, 196]} size={26} line={130} weight={500} color="#f0c987" className="nowrap crumbs">
        <Link href="/events">Events</Link>{"\u00a0 / \u00a0"}<Link href={`/competitions#${category?.word}`}>{event.kind}</Link>{"\u00a0 / \u00a0"}{event.club}
      </Text>
      <Window className="tilt from-left" at={[163, 196, 620, 826.7]} src={picture(event)} />
      <Box at={[860, 232, 897, 191.6]} className="to-middle"><Title as="h1" write text={name} size={fit(name, 147.4, 890)} /></Box>
      <Text at={[860, 452, 880]} size={32} line={145}>{text}</Text>
      <dl>
        {facts.map(([label, values], i) => (
          <div key={label} className="at fact" style={place([860 + (i % 2) * 450, 640 + more + (i > 1 ? tall + 20 : 0), 430, i > 1 ? 110 : tall])}>
            <Text as="dt" at={[28, 20]} size={22} line={130} weight={700} color="#f0a93b">{label}</Text>
            {values.map((value, n) => <Text as="dd" key={value} at={[28, 52 + n * 38]} size={28} line={130} weight={500} className="nowrap">{value}</Text>)}
          </div>
        ))}
      </dl>
      <Button at={[860, 934 + down, 381.6, 86.8]} size={32} color="#302849" href="#register">Register your group</Button>
      <Button at={[1261.6, 934 + down, 304.6, 88.8]} size={32} bg="#302849" color="#fbe8cf" line="#bbadd9" href="/code-of-conduct">Read the rules</Button>

      <Box as="section" id="register" at={[163, 1160 + down, 1594, 760]} bg="#fbe8cf" round={54}>
        <Title text="register" at={[60, 50]} size={107.7} color="#5d1004" />
        <Text at={[60, 220, 380]} size={28} line={145} color="#5d1004">One form for the whole group. The group lead fills it in.</Text>
        <Text at={[60, 350, 380]} size={28} line={140} weight={700} color="#a6133a">You need an Odyssey pass to {event.kind === "Dance and drama" || event.kind === "Music" ? "perform" : "take part"}.</Text>
        <Button at={[60, 460, 215.8, 72.4]} size={26} line="#5d1004" href="/passes">See passes</Button>
        <span className="at perforation" style={place([515, 50, 0, 660])} />
        <Form at={[0, 0, 1594, 760]} className="see-through" label={`Register for ${event.name}`}>
          <Field at={[577, 96, 460, 72]} label="Group name" name="group" placeholder="What do we announce you as?" />
          <Field at={[1073, 96, 460, 72]} label="Group lead" name="lead" placeholder="Full name" />
          <Field at={[577, 236, 460, 72]} label="Email address" name="email" type="email" placeholder="you@example.com" />
          <Field at={[1073, 236, 460, 72]} label="Phone" name="phone" type="tel" placeholder="10-digit number" />
          <Field at={[577, 376, 460, 72]} label="College" name="college" placeholder="Your college or school" />
          <Field at={[1073, 376, 460, 72]} label={dancers ? "Number of dancers" : "Number of people"} name="people" type="number" placeholder="How many of you?" />
          <Button at={[577, 520, 328, 81]} size={30} bg="#5d1004" color="#fbe8cf" type="submit">Send registration</Button>
          <Text at={[927, 540]} size={26} line={130} color="#5d1004" className="nowrap">We reply by email with your slot.</Text>
        </Form>
      </Box>
    </Page>
  );
}
