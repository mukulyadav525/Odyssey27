import { Suspense } from "react";
import { publicSchedule } from "@/app/api/(modules)/v1/festival/festival.services";
import { eventViews } from "@/lib/fest/presentation";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { CompetitionList } from "@/components/pages/programme/CompetitionList";

export const metadata: Metadata = { title: "Competitions" };

export default function Competitions() {
  return (
    <Page tint="red">
      <PageHead title="competitions" flank="elephants" sub="Bring your crew. Bring your college. Leave with the trophy." />
      <Suspense fallback={<p className="wrap" role="status">Loading competitions…</p>}><LiveCompetitions /></Suspense>
    </Page>
  );
}

async function LiveCompetitions() {
  const schedule = await publicSchedule();
  return schedule ? <CompetitionList events={eventViews(schedule)} /> : <p className="wrap">The schedule is temporarily unavailable.</p>;
}
