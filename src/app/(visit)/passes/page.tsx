import type { Metadata } from "next";
import Link from "next/link";
import { Page, PageHead } from "@/components/Page";
import { PassCatalog } from "@/components/pages/visit/PassCatalog";
import { passSteps } from "@/content/getting-here";

export const metadata: Metadata = { title: "Passes" };

export default function Passes(): React.JSX.Element {
  return (
    <Page tint="red">
      <PageHead title="passes" flank="elephants" sub="Apply for the shows and festival days you want to attend." />
      <PassCatalog />
      <section className="wrap pass-steps cream" aria-labelledby="pass-steps-heading">
        <h2 className="big" id="pass-steps-heading">Three steps to the gate</h2>
        <ol className="steps" role="list">
          {passSteps.map((step, index) => (
            <li key={step.title}>
              <span className="pass-step-number" aria-hidden="true">{index + 1}</span>
              <div>
                <h3 className="mid">{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="pass-links">
          <Link href="/accommodation">Accommodation</Link>
          <Link href="/faqs#terms">Terms</Link>
        </div>
      </section>
    </Page>
  );
}
