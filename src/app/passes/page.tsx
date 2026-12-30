import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { GetPass } from "@/components/pages/GetPass";
import { festivalPass, passSteps } from "@/content/getting-here";

export const metadata: Metadata = { title: "Passes" };

export default function Passes(): React.JSX.Element {
  return (
    <Page tint="red">
      <PageHead title="passes" flank="elephants" sub="One free pass for the whole festival." />
      <section id="get-a-pass" className="wrap ticket cream">
        <div className="ticket-side stack">
          <Heading text="get a pass" />
          <p>{festivalPass.price} · {festivalPass.access}</p>
          <p>{festivalPass.show}</p>
          <Link className="text-link" href="/my-passes">Open My pass</Link>
        </div>
        <div className="ticket-main"><GetPass /></div>
      </section>
      <section className="wrap section">
        <h2 className="big">Three steps to the gate</h2>
        <ol className="g3 grid steps">{passSteps.map((step) => <li key={step.title} className="card maroon"><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>
    </Page>
  );
}
