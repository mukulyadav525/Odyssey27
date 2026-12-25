import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page, PageHead } from "@/components/Page";
import { Reveal } from "@/components/Reveal";
import { Name } from "@/components/Name";
import { sponsorTiers } from "@/content/family";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Sponsors" };

export default function Sponsors() {
  return (
    <Page tint="plum">
      <PageHead title="sponsors" flank="elephants" sub="The families who make this wedding possible." />
      <div className="wrap tiers">
        {sponsorTiers.map((tier) => (
          <Reveal key={tier.tier} className={`tier tier-${tier.tier}`}>
            <h2><Name text={tier.tier} /></h2>
            <div>
              {tier.logos.map((item) => <div key={item.name} className="plaque"><div className="logo-slot"><img src={item.logo} alt={item.name} /></div></div>)}
              {Array.from({ length: Math.max(0, tier.frames - tier.logos.length) }, (_, i) => <Link key={i} href="/sponsor-us" className="plaque"><div className="logo-slot">Your logo here</div></Link>)}
            </div>
          </Reveal>
        ))}
      </div>
      <section className="wrap card cream strip top-gap partners">
        <div><Heading text="partners" /><p>Put your brand in front of students from across Delhi for two days. Dates revealing soon. Our sponsorship team, Parth Kumar and Ayush Kumar, will share the brochure.</p></div>
        <div className="btns"><a className="btn btn-maroon" href={`mailto:${site.email}?subject=Odyssey%202027%20sponsorship%20brochure`}>Ask for the brochure</a><Link className="btn btn-line" href="/sponsor-us">See the roles</Link></div>
      </section>
    </Page>
  );
}
