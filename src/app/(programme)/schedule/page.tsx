import { Suspense } from "react";
import { FestivalNotices } from "@/components/pages/programme/FestivalUpdates";
import { publicSchedule } from "@/app/api/(modules)/v1/festival/festival.services";
import { eventViews } from "@/lib/fest/presentation";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { DaySchedule } from "@/components/pages/programme/DaySchedule";

export const metadata: Metadata = { title: "Schedule" };

export default function Schedule() {
  return (
    <Page tint="red">
      <PageHead title="schedule" flank="elephants" sub="Two days, one very long wedding." />
      <FestivalNotices urgentOnly />
      <Suspense fallback={<p className="wrap" role="status">Loading schedule…</p>}><LiveSchedule /></Suspense>
    </Page>
  );
}

async function LiveSchedule() {
  const schedule = await publicSchedule();
  return schedule ? <DaySchedule events={eventViews(schedule)} /> : <p className="wrap">The schedule is temporarily unavailable.</p>;
}
