import type { Metadata } from "next";
import Link from "next/link";
import { DemoForm } from "@/components/Form";
import { Draft, Page, PageHead } from "@/components/Page";
import { LostList } from "@/components/pages/LostList";

export const metadata: Metadata = { title: "Lost & Found" };

export default function LostAndFound() {
  return (
    <Page tint="plum">
      <PageHead title="lost and found" sub="Somebody’s dupatta. Somebody’s charger. Maybe yours." />
      <LostList />
      <div className="wrap g2 grid top-gap">
        <section className="card maroon lost-form"><h2 className="big">Lost something?</h2><p>Tell us what it looks like. We’ll message you if it turns up.</p><DemoForm id="lost" button="Report it" fields={[
          { name: "what", label: "What is it?", placeholder: "One detail helps", wide: true }, { name: "where", label: "Where did you last have it?", placeholder: "Near which stop?", wide: true }, { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", wide: true },
        ]} /></section>
        <section className="card cream stack"><h2 className="big">Found something?</h2><p>Hand it to any volunteer or the help desk. They’ll tag it and put it up here within the hour.</p><p className="accent"><strong>To claim an item, bring your pass and one detail only the owner would know.</strong></p><Link className="btn btn-maroon" href="/map">Find the help desk</Link></section>
      </div>
      <div className="wrap top-gap"><Draft>Sample items.</Draft></div>
    </Page>
  );
}
