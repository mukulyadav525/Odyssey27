import Link from "next/link";
import { campusHealth, helplines, whileYouWait } from "@/content/help";
import { Heading } from "@/components/Heading";

const tel = (number: string) => `tel:${number.startsWith("0") ? `+91${number.slice(1)}`.replace(/ /g, "") : number.replace(/ /g, "")}`;

/** The numbers to call, at the end of Contact Us. `calm` keeps it still, so it can be read in a hurry. */
export function Emergency() {
  return (
    <section id="emergency" className="calm part">
      <Heading text="emergency contacts" className="heading-centre wrap" />
      <div className="rani sos">
        <div className="wrap">
          <h3>Someone in danger? Call now.</h3>
          <a href="tel:112" aria-label="Call 112" className="sos-number">112</a>
          <div className="stack"><p>Police, ambulance and fire. One number, free, all day and night.</p><a className="btn btn-gold btn-big" href="tel:112">Call 112</a></div>
        </div>
      </div>
      <div className="wrap card cream strip security">
        <div><h3>On campus, call security first</h3><a href="tel:+911126907592">+91 11 2690 7592</a><p>From a campus phone, dial 592. They know the gates and the shortest way to you.</p></div>
        <a className="btn btn-maroon btn-big" href="tel:+911126907592">Call security</a>
      </div>
      <div className="wrap card cream strip security">
        <div><h3>{campusHealth.name}</h3><a href={tel(campusHealth.number)}>{campusHealth.number}</a><p>{campusHealth.location}</p><p>Contact the Health Centre for medical help on campus.</p></div>
        <a className="btn btn-maroon btn-big" href={tel(campusHealth.number)}>Call Health Centre</a>
      </div>
      <div className="wrap g3 grid helplines">{helplines.map((line, i) => <section key={line.name} className={`card ${["gold", "indigo", "maroon"][i]}`}><h3>{line.name}</h3><strong>{line.number}</strong><a className={`btn ${i ? "btn-cream" : "btn-maroon"}`} href={tel(line.number)} aria-label={`Call ${line.name}`}>Call</a></section>)}</div>
      <div className="wrap top-gap">
        <h3 className="big">While you wait</h3>
        <ol className="g3 grid wait">{whileYouWait.map((step) => <li key={step.title} className="card maroon"><h4 className="mid">{step.title}</h4><p>{step.text}</p></li>)}</ol>
        <div className="btns"><Link className="btn btn-cream" href="/map">Open the campus map</Link></div>
      </div>
    </section>
  );
}
