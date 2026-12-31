import { FestivalNotices } from "@/components/pages/programme/FestivalUpdates";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { EmailBox } from "@/components/pages/programme/News";

export const metadata: Metadata = { title: "Announcements" };

export default function Announcements() {
  return (
    <Page tint="red">
      <PageHead title="announcements" align="left" sub="Announcements and live updates from the fest, all in one place." />
      <FestivalNotices />
      <section className="wrap card indigo strip top-gap">
        <div><h2 className="big">Get the big ones by email</h2><p>Artist reveals, pass sales and schedule changes. Nothing else.</p></div>
        <EmailBox button="Subscribe" />
      </section>
    </Page>
  );
}
