import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { EmailBox } from "@/components/pages/programme/News";

export const metadata: Metadata = {
  title: "Unsubscribe",
  robots: { index: false, follow: false },
};

export default function Unsubscribe() {
  return (
    <Page tint="indigo">
      <PageHead title="unsubscribe" sub="Enter the email address that receives Odyssey updates." />
      <section className="wrap card cream">
        <EmailBox button="Unsubscribe" tone="maroon" mode="unsubscribe" />
      </section>
    </Page>
  );
}
