import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { Diary } from "@/components/pages/Diary";

export const metadata: Metadata = { title: "My Registrations" };

export default function MyRegistrations() {
  return (
    <Page tint="indigo">
      <PageHead title="my registrations" align="left" sub="Four events, two days, one clash to sort out." tag="Sample account. Sign-in is not connected yet." />
      <Diary />
    </Page>
  );
}
