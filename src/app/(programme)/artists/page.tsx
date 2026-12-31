import { ArtistLineup } from "@/components/pages/programme/FestivalUpdates";
import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Page } from "@/components/Page";
import { Envelopes } from "@/components/pages/programme/Envelopes";
import { EmailBox } from "@/components/pages/programme/News";
import { Word } from "@/components/Word";
import { receptionArtwork } from "@/content/fest";

export const metadata: Metadata = { title: "Artist Lineup" };

export default function Artists() {
  return (
    <Page tint="indigo" className="artists">
      <ArtistLineup fallback={<section className="nirvana">
        <img className="nirvana-stage" src={receptionArtwork} alt="" />
        <div className="nirvana-beams" aria-hidden><i /><i /><i /><i /><i /></div>
        <h1 className="page-title"><Word text="nirvana night" /></h1>
        <p className="nirvana-ask">Who walks out last?</p>
        <p className="page-sub">One star artist closes the wedding. The name stays sealed until the reveal.</p>
        <Envelopes />
        <EmailBox button="Tell me when it drops" folded />
      </section>} />
      <section className="cream band">
        <div className="wrap classical">
          <div className="stack">
            <Heading text="classical night" />
            <p className="big accent">The quiet one. Sit on the floor, close your eyes and let the raga do the work.</p>
            <p>An evening of Indian and international classical music, with stars of the form and artists who keep folk traditions alive. Artists to be announced.</p>
            <Link className="btn btn-maroon" href="/schedule">See the schedule</Link>
          </div>
          <img src="/img/music.webp" alt="Painting of a dhol player on a rooftop" loading="lazy" />
        </div>
      </section>
      <section className="wrap section stack">
        <Heading text="the stage so far" />
        <p className="big">Shankar-Ehsaan-Loy, Jubin Nautiyal, Zakir Khan, Hardy Sandhu, Guru Randhawa, Prateek Kuhad and more have closed Odyssey before.</p>
        <Link className="btn btn-cream" href="/past-editions">Past editions</Link>
      </section>
    </Page>
  );
}
