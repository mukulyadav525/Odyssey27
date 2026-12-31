import Link from "next/link";
import { SiteForm } from "@/components/Form";
import { Heading } from "@/components/Heading";
import { LostList } from "./LostList";

/** Found items and the form to report a lost one, below the house rules. */
export function LostAndFound() {
  return (
    <section id="lost-and-found" className="part">
      <Heading text="lost and found" className="heading-centre wrap" />
      <p className="part-sub">Somebody’s dupatta. Somebody’s charger. Maybe yours.</p>
      <LostList />
      <div className="wrap g2 grid top-gap">
        <section className="card maroon lost-form"><h3 className="big">Lost something?</h3><p>Tell us what it looks like. We can email you if it turns up.</p><SiteForm id="lost" visitorForm="lost-reports" button="Report it" fields={[
          { name: "what", label: "What is it?", placeholder: "One detail helps", wide: true }, { name: "where", label: "Where did you last have it?", placeholder: "Near which stop?", wide: true }, { name: "email", label: "Email address", type: "email", placeholder: "you@example.com", wide: true },
        ]} /></section>
        <section className="card cream stack"><h3 className="big">Found something?</h3><p>Hand it to any volunteer or the help desk. Staff can list it here.</p><p className="accent"><strong>To claim an item, bring your pass and one detail only the owner would know.</strong></p><Link className="btn btn-maroon" href="/map">Find the help desk</Link></section>
      </div>
    </section>
  );
}
