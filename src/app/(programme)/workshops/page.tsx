import type { Metadata } from "next";
import { Heading } from "@/components/Heading";
import { Draft, Page, PageHead } from "@/components/Page";
import { WorkshopStrips } from "@/components/pages/programme/WorkshopStrips";
import { workshopSteps } from "@/content/functions";

export const metadata: Metadata = { title: "Workshops" };

export default function Workshops() {
  return (
    <Page tint="plum">
      <PageHead title="workshops" sub="Learn something you can show off by the evening." />
      <WorkshopStrips />
      <section className="wrap section">
        <Heading text="how it works" />
        <ol className="g3 grid ruled">{workshopSteps.map((step) => <li key={step.title}><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <Draft>Proposed workshops. The team still has to confirm hosts and times.</Draft>
      </section>
    </Page>
  );
}
