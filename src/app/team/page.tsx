import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import { Draft, Page, PageHead } from "@/components/Page";
import { TeamGrid } from "@/components/pages/TeamGrid";

export const metadata: Metadata = { title: "Organising Team" };

export default function Team() {
  return (
    <Page tint="plum">
      <PageHead title="our team" flank="elephants" sub="The relatives doing all the running around." />
      <HiddenShoe />
      <TeamGrid />
      <div className="wrap"><Draft>Portraits go in once the team shares its photos.</Draft></div>
    </Page>
  );
}
