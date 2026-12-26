import type { Metadata } from "next";
import Link from "next/link";
import { SiteForm } from "@/components/Form";
import { Draft, Page, PageHead } from "@/components/Page";
import { Word } from "@/components/Word";
import { ambassadorDoes, ambassadorGets } from "@/content/family";

export const metadata: Metadata = { title: "Campus Ambassador" };

export default function CampusAmbassador() {
  return (
    <Page tint="red">
      <PageHead title="campus ambassador" align="left"><p className="big ca-ask">We’re looking for a good match for your college.</p></PageHead>
      <div className="wrap ca-grid">
        <div className="stack">
          <p className="ca-lead">One person who knows everyone, posts fast and can fill a bus. Send us your biodata.</p>
          <Link className="btn btn-line" href="/leaderboard">See the leaderboard</Link>
          <section className="card maroon"><h2 className="mid">What you do</h2><ul className="dots">{ambassadorDoes.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="card gold"><h2 className="mid">What you get</h2><ul className="dots">{ambassadorGets.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <Draft>Rewards are proposed. The team needs to confirm them.</Draft>
        </div>
        <section id="biodata" className="stamp-cream"><div className="biodata">
          <div className="biodata-photo" aria-hidden><i /><span>Your photo</span></div>
          <h2><Word text="biodata" /></h2>
          <SiteForm
            id="ca" visitorForm="ambassador-applications" button="Send my biodata" note="We use your email to reply to your application."
            fields={[
              { name: "name", label: "Name", placeholder: "Full name", wide: true },
              { name: "college", label: "College", placeholder: "Your college", wide: true },
              { name: "email", label: "Email address", type: "email", wide: true },
              { name: "course", label: "Year and course", placeholder: "2nd year, B.Tech" },
              { name: "instagram", label: "Instagram", placeholder: "@handle" },
              { name: "societies", label: "Societies you’re part of", placeholder: "Dance, debate, the canteen", wide: true, optional: true },
              { name: "why", label: "Why should we say yes?", placeholder: "Tell us in two lines", type: "textarea", maxLength: 2000 },
            ]}
          />
        </div></section>
      </div>
    </Page>
  );
}
