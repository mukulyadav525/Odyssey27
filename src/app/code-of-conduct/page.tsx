import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { houseRules } from "@/content/help";

export const metadata: Metadata = { title: "Code of Conduct" };

export default function CodeOfConduct() {
  return (
    <Page tint="indigo">
      <PageHead title="house rules" sub="You’re a guest at a wedding. Behave like the family is watching." />
      <ol className="wrap house">{houseRules.map((item) => <li key={item.rule}><Reveal><h2>{item.rule}</h2><p>{item.text}</p></Reveal></li>)}</ol>
      <section className="wrap card cream strip top-gap"><div><h2 className="big">Seen something? Tell us.</h2><p>Find any volunteer or call campus security. You can stay anonymous. Breaking these rules can mean leaving the fest without a refund.</p></div><div className="btns"><Link className="btn btn-rani" href="/emergency">Emergency numbers</Link><Link className="btn btn-line" href="/contact">Write to us</Link></div></section>
      <div className="wrap"><Draft>Draft for the convenors and the institute to review.</Draft></div>
    </Page>
  );
}
