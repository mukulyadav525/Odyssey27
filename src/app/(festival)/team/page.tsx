import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { TeamGrid } from "@/components/pages/festival/TeamGrid";

export const metadata: Metadata = { title: "Organising Team" };

export default function Team() {
  return (
    <Page tint="red" rosettes="indigo" long>
      <PageHead title="our team" flank="baraat" />
      <TeamGrid />
    </Page>
  );
}
