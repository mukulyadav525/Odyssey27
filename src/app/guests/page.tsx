import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { Word } from "@/components/Word";
import { guests } from "@/content/functions";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Special Guests" };

export default function Guests() {
  return (
    <Page tint="red">
      <PageHead title="special guests" flank="baraat" sub="The table is set. The names go down as each guest says yes." />
      <div className="table">
        <img src="/img/rosette-red.webp" alt="" />
        <div className="table-card cream"><Word text="be our guest" still /><p>Dates: {site.dates.toLowerCase()}</p></div>
        <ul>
          {guests.map((guest, i) => {
            const angle = (i / guests.length) * Math.PI * 2 - Math.PI / 2;
            const at = { left: `${(50 + Math.cos(angle) * 48).toFixed(2)}%`, top: `${(50 + Math.sin(angle) * 48).toFixed(2)}%` };
            return <li key={guest} style={at} className={i === 0 ? "honour" : ""}><div><strong>{guest}</strong><span>To be announced</span></div></li>;
          })}
        </ul>
      </div>
      <section className="wrap card indigo strip top-gap">
        <div><h2 className="mid">Know someone who should be at this table?</h2><p>Tell the team who you would invite and why. Write to {site.email}.</p></div>
        <a className="btn btn-gold" href={`mailto:${site.email}?subject=A%20guest%20for%20Odyssey`}>Suggest a guest</a>
      </section>
    </Page>
  );
}
