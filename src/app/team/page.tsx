import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { TeamFilters } from "@/components/TeamFilters";
import { Box, Picture, Text, Title, place } from "@/components/design";
import { team } from "@/content/family";

export const metadata: Metadata = { title: "Organising Team" };

export default function Team() {
  return (
    <Page tint="indigo" end={3920} sky={4400} mandala={-1000} rosettes={[640, 2300]} out={480} flank="baraat">
      <Title as="h1" write text="our team" at={[561.5, 196]} size={200} />
      <TeamFilters />
      {team.map((group) => (
        <section key={group.team} className="portraits" aria-label={group.team}>
          <Box at={[group.at[0], group.at[1] - (group.big ? 0 : 60)]} id={group.id} className="anchor" />
          {!group.big && <Text as="h2" at={[group.at[0], group.at[1] - 60, group.people.length * 284 - 20]} size={30} line={130} weight={700} align="center">{group.team}</Text>}
          {group.people.map((person, i) => <Portrait key={person.name} person={person} big={group.big} x={group.at[0] + i * (group.big ? 484 : 284)} y={group.at[1]} />)}
        </section>
      ))}
    </Page>
  );
}

function Portrait({ person, big, x, y }: { person: { name: string; role?: string; photo?: string }; big?: boolean; x: number; y: number }) {
  const [w, h, nameY, nameH] = big ? [444, 592, 608, 78] : [264, 352, 361.5, 46.4];
  return (
    <Box as="figure" at={[x, y, w, nameY + nameH]} className="portrait keep" rise>
      <Picture at={[0, 0, w, h]} src={person.photo ?? "/img/home-sky.webp"} alt={person.photo ? person.name : ""} className="cover-fit" />
      <Picture at={[0, 0, w, h]} src="/img/arch.webp" className="cover-fit" />
      {!person.photo && <div className="at to-centre" aria-hidden style={place([0, big ? 177.6 : 105.6, w])}><Title as="span" text={person.name[0].toLowerCase()} size={big ? 230.8 : 137.3} /></div>}
      <figcaption>
        <Box at={[0, nameY, w, nameH]} bg="#302849" className="name-plate" style={{ borderRadius: big ? ".75rem" : ".4375rem", borderWidth: big ? ".125rem" : ".075rem" }}>
          <Text as="span" at={[0, big ? 16 : 9.5, w - (big ? 4 : 2.4)]} size={big ? 32 : person.name.length > 17 ? 21 : 23} weight={700} align="center" style={{ lineHeight: big ? "2.625rem" : "1.5625rem" }}>{person.name}</Text>
        </Box>
        {person.role && <Text as="span" at={[0, 702, w]} size={28} line={130} weight={500} align="center" color="#f0c987">{person.role}</Text>}
      </figcaption>
    </Box>
  );
}
