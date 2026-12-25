import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { GetPass } from "@/components/pages/GetPass";
import { Name } from "@/components/Name";
import { passes, passSteps } from "@/content/getting-here";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Passes" };

export default function Passes() {
  return (
    <Page tint="red">
      <PageHead title="passes" flank="elephants" sub="One pass opens the gates for the whole wedding. Pick the guest you are." />
      <div className="wrap g3 grid">
        {passes.map((pass, i) => (
          <Reveal key={pass.slug} delay={i * 70}>
            <article className={`pass ${pass.tone}`}>
              <div className="pass-top">
                <img src={pass.picture} alt="" className={`fit-${pass.fit}`} />
                <h2><Name text={pass.name} /></h2>
                <p className="label accent">{pass.days}</p>
                <p>{pass.text}</p>
              </div>
              <div className="pass-stub">
                <p className="mid">{pass.price}</p>
                <p>Dates: {site.dates.toLowerCase()}</p>
                <a className={`btn ${pass.tone === "indigo" ? "btn-gold" : "btn-maroon"}`} href="#get-a-pass">Get this pass</a>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
      <HiddenShoe />
      <section className="wrap section">
        <h2 className="big">Three steps to the gate</h2>
        <ol className="g3 grid steps">{passSteps.map((step) => <li key={step.title} className="card maroon"><h3 className="mid">{step.title}</h3><p>{step.text}</p></li>)}</ol>
      </section>
      <section id="get-a-pass" className="wrap ticket cream">
        <div className="ticket-side stack"><Heading text="get a pass" /><p>Passes are not on sale yet. Try the form to see how it will work.</p></div>
        <div className="ticket-main"><GetPass /></div>
      </section>
      <div className="wrap btns top-gap">
        <Link className="btn btn-line" href="/accommodation">See accommodation</Link>
        <Link className="btn btn-line" href="/refunds">Terms and refunds</Link>
      </div>
    </Page>
  );
}
