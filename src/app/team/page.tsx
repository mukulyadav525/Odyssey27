import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { TeamGrid } from "@/components/pages/TeamGrid";

export const metadata: Metadata = { title: "Organising Team" };

export default function Team() {
  return (
    <Page tint="red" rosette="indigo" className="team-page">
      <PageHead title="our team" flank="baraat" sub="The relatives doing all the running around." />
      <HiddenShoe />
      <TeamGrid />
    </Page>
  );
}
