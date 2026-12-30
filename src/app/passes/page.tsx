import type { Metadata } from "next";
import Link from "next/link";
import { Name } from "@/components/Name";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { festivalPass, passes, passSteps } from "@/content/getting-here";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Passes" };

export default function Passes(): React.JSX.Element {
  return (
    <Page tint="red">
      <PageHead title="passes" flank="elephants" sub="Each day has one pass for its events and its night. Pick every one you want." />
      <div className="wrap g4 grid passes">
        {passes.map((pass, i) => (
          <Reveal key={pass.slug} delay={i * 70}>
            <article className="pass tilt">
              <div className="pass-top">
                <div className={`pass-art art-${pass.slug}`}><img src={pass.picture} alt="" /></div>
                <h2><Name text={pass.name.replace("-", " ")} /></h2>
                <p className="accent">{pass.days}</p>
                <p className="pass-text">{pass.text}</p>
              </div>
              <div className="pass-stub">
                <p className="mid">{festivalPass.price}</p>
                <p>Date: {site.dates.toLowerCase()}</p>
                <Link className="btn btn-maroon" href={`/my-passes?pass=${pass.slug}`} aria-label={`Get this pass: ${pass.name}`}>Get this pass</Link>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <section className="wrap pass-steps">
        <h2 className="big">Three steps to the gate</h2>
        <ol className="g3 grid steps">{passSteps.map((step) => <li key={step.title} className="card maroon"><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
        <div className="pass-links">
          <Link href="/accommodation">Coming from outside Delhi? See accommodation</Link>
          <Link href="/faqs#terms">Terms and refunds</Link>
        </div>
      </section>
    </Page>
  );
}
