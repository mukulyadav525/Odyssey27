import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { ownIdeas, reach, roles } from "@/content/family";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Sponsorship Opportunities" };

export default function SponsorUs() {
  const ask = `mailto:${site.email}?subject=Odyssey%202027%20sponsorship%20proposal`;
  return (
    <Page tint="indigo">
      <PageHead title="pay for the wedding" sub="Your brand, on the biggest guest list in Delhi." />
      <dl className="wrap reach">{reach.map((item) => <div key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      <section className="wrap section">
        <Heading text="choose your role" />
        <div className="roles">
          {roles.map((role, i) => <Reveal key={role.name} delay={i * 60}><article className={["gold", "cream", "rani", "maroon", "indigo"][i]}><h3 className="big">{role.name}</h3><p className="label">{role.role}</p><p>{role.text}</p></article></Reveal>)}
        </div>
      </section>
      <section className="wrap card cream">
        <h2 className="big">Or bring something nobody else has</h2>
        <div className="g3 grid ideas">{ownIdeas.map((idea) => <article key={idea.title}><h3 className="mid accent">{idea.title}</h3><p>{idea.text}</p></article>)}</div>
      </section>
      <section className="wrap card gold strip proposal"><h2 className="big">Want the full proposal?</h2><div className="btns"><a className="btn btn-maroon" href={ask}>Ask for the deck</a><Link className="btn btn-line" href="/sponsors">See who’s already in</Link></div></section>
    </Page>
  );
}
