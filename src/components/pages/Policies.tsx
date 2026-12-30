import Link from "next/link";
import { privacyPromises, privacyRows, refundNotice, terms } from "@/content/help";
import { Heading } from "../Heading";
import { Draft } from "../Page";

/** Terms, privacy and refunds, below the questions on the FAQs page. */
export function Policies() {
  return (
    <>
      <section id="terms" className="part">
        <Heading text="terms" className="heading-centre wrap" />
        <p className="part-sub">The rules for passes, entry and safety.</p>
        <div className="wrap grid terms">{terms.map((item) => <section key={item.title} className="card indigo"><h3 className="mid">{item.title}</h3><p>To be written by the organising team: {item.text}</p></section>)}</div>
      </section>
      <section id="privacy" className="part">
        <Heading text="privacy policy" className="heading-centre wrap" />
        <p className="part-sub">What we know about you, why, and how to make us forget.</p>
        <div className="wrap card cream table-scroll"><table><thead><tr><th scope="col">What we keep</th><th scope="col">Why</th><th scope="col">For how long</th></tr></thead><tbody>{privacyRows.map(([what, why, time]) => <tr key={what}><th scope="row">{what}</th><td>{why}</td><td>{time}</td></tr>)}</tbody></table></div>
        <div className="wrap g3 grid promises">{privacyPromises.map((item, i) => <section key={item.title} className={`card ${["gold", "cream", "maroon"][i]}`}><h3 className="mid">{item.title}</h3><p>{item.text}</p></section>)}</div>
        <div className="wrap strip top-gap"><Draft>Draft. This website does not store anything yet. Needs review by the institute before launch, including any sponsor data sharing.</Draft><Link className="btn btn-cream" href="/contact">Contact us</Link></div>
      </section>
      <section id="refunds" className="part">
        <Heading text="refund policy" className="heading-centre wrap" />
        <p className="part-sub">{refundNotice}</p>
        <div className="wrap btns btns-centre"><Link className="btn btn-cream" href="/passes">See passes</Link></div>
      </section>
    </>
  );
}
