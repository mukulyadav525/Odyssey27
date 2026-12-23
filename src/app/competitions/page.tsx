import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { CompetitionList } from "@/components/pages/CompetitionList";

export const metadata: Metadata = { title: "Competitions" };

export default function Competitions() {
  return (
    <Page tint="red">
      <PageHead title="competitions" flank="elephants" sub="Bring your crew. Bring your college. Leave with the trophy." />
      <CompetitionList />
    </Page>
  );
}
