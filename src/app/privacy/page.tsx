import type { Metadata } from "next";
import Link from "next/link";
import { Draft, Page, PageHead } from "@/components/Page";
import { privacyPromises, privacyRows } from "@/content/help";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Privacy() {
  return (
    <Page tint="plum">
      <PageHead title="privacy" flank="elephants" sub="What we know about you, why, and how to make us forget." />
      <div className="wrap card cream table-scroll"><table><thead><tr><th scope="col">What we keep</th><th scope="col">Why</th><th scope="col">For how long</th></tr></thead><tbody>{privacyRows.map(([what, why, time]) => <tr key={what}><th scope="row">{what}</th><td>{why}</td><td>{time}</td></tr>)}</tbody></table></div>
      <div className="wrap g3 grid top-gap">{privacyPromises.map((item) => <section key={item.title} className="card night"><h2 className="mid">{item.title}</h2><p>{item.text}</p></section>)}</div>
      <div className="wrap btns top-gap"><Link className="btn btn-cream" href="/contact">Contact us</Link><Draft>Draft. This website does not store anything yet. Needs review by the institute before launch, including any sponsor data sharing.</Draft></div>
    </Page>
  );
}
