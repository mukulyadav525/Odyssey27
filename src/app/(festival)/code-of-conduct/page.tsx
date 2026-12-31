import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Draft, Page, PageHead } from "@/components/Page";
import { FeedbackForm } from "@/components/pages/festival/FeedbackForm";
import { LostAndFound } from "@/components/pages/festival/LostAndFound";
import { Reveal } from "@/components/Reveal";
import { houseRules } from "@/content/help";

export const metadata: Metadata = { title: "House Rules" };

export default function CodeOfConduct() {
  return (
    <Page tint="indigo" long>
      <PageHead title="house rules" sub="You’re a guest at a wedding. Behave like the family is watching."><div className="btns"><a className="btn btn-line" href="#lost-and-found">Lost and found</a><a className="btn btn-line" href="#feedback">Feedback</a></div></PageHead>
      <ol className="house">{houseRules.map((item, i) => <li key={item.rule} className={["gold", "cream", "rani", "indigo", "gold", "cream", "maroon"][i]}><Reveal className="wrap"><h2>{item.rule}</h2><p>{item.text}</p></Reveal></li>)}</ol>
      <section className="wrap card night strip seen-something"><div><h2 className="big">Seen something? Tell us.</h2><p>Find any volunteer or call campus security. You can stay anonymous. Breaking these rules can mean leaving the fest.</p></div><div className="btns"><Link className="btn btn-gold" href="/contact#emergency">Emergency numbers</Link><Link className="btn btn-line" href="/contact">Write to us</Link></div></section>
      <div className="wrap"><Draft>Draft for the convenors and the institute to review.</Draft></div>
      <LostAndFound />
      <section id="feedback" className="part">
        <Heading text="feedback" className="heading-centre wrap" />
        <p className="part-sub">Tell us what to keep and what to fix for next year.</p>
        <div className="wrap"><FeedbackForm /></div>
      </section>
    </Page>
  );
}
