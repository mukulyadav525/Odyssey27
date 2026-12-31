import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { VenueWalk } from "@/components/pages/festival/VenueWalk";
import { AboutIntro } from "@/components/pages/festival/AboutIntro";
import { about } from "@/content/fest";

export const metadata: Metadata = { title: "About Odyssey" };

export default function About() {
  return (
    <Page tint="red">
      <AboutIntro />
      <dl className="maroon about-numbers">
        {about.numbers.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
      </dl>
      <VenueWalk />
    </Page>
  );
}
