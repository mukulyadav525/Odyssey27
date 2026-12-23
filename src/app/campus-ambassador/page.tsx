import type { Metadata } from "next";
import Link from "next/link";
import { DemoForm } from "@/components/Form";
import { Draft, Page, PageHead } from "@/components/Page";
import { Word } from "@/components/Word";
import { ambassadorDoes, ambassadorGets } from "@/content/family";

export const metadata: Metadata = { title: "Campus Ambassador" };

export default function CampusAmbassador() {
  return (
    <Page tint="red">
      <PageHead title="campus ambassador" align="left" sub={<><strong className="big">We’re looking for a good match for your college.</strong><br />One person who knows everyone, posts fast and can fill a bus. Send us your biodata.</>}>
        <div className="btns"><a className="btn btn-cream" href="#biodata">Send my biodata</a><Link className="btn btn-line" href="/leaderboard">See the leaderboard</Link></div>
      </PageHead>
      <div className="wrap ca-grid">
        <section id="biodata" className="stamp"><div className="cream biodata">
          <h2><Word text="biodata" /></h2>
          <DemoForm
            id="ca" button="Send my biodata" note="Applications open soon."
            fields={[
              { name: "name", label: "Name", placeholder: "Full name" },
              { name: "college", label: "College", placeholder: "Your college" },
              { name: "course", label: "Year and course", placeholder: "2nd year, B.Tech" },
              { name: "instagram", label: "Instagram", placeholder: "@handle" },
              { name: "societies", label: "Societies you’re part of", placeholder: "Dance, debate, the canteen", wide: true, optional: true },
              { name: "why", label: "Why should we say yes?", placeholder: "Tell us in two lines", type: "textarea" },
            ]}
          />
        </div></section>
        <div className="stack">
          <section className="card maroon"><h2 className="big">What you do</h2><ul className="ticks">{ambassadorDoes.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="card gold"><h2 className="big">What you get</h2><ul className="ticks">{ambassadorGets.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <Draft>Rewards are proposed. The team needs to confirm them.</Draft>
        </div>
      </div>
    </Page>
  );
}
