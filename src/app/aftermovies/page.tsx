import type { Metadata } from "next";
import Link from "next/link";
import { Heading } from "@/components/Heading";
import { Draft, Page, PageHead } from "@/components/Page";
import { Film } from "@/components/pages/Film";
import { films, mainFilm } from "@/content/fest";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Aftermovies" };

export default function Aftermovies() {
  return (
    <Page tint="indigo">
      <PageHead title="aftermovies" />
      <div className="wrap"><Film film={mainFilm} big /></div>
      <section className="wrap section">
        <Heading text="more films" />
        <div className="films">{films.map((film) => <Film key={film.title} film={film} />)}</div>
        <Draft>Film stills are placeholders until the final cuts are uploaded.</Draft>
        <div className="btns top-gap">
          <a className="btn btn-cream" href={site.instagram} target="_blank" rel="noreferrer">Follow {site.handle}</a>
          <Link className="btn btn-line" href="/past-editions">Past editions</Link>
        </div>
      </section>
    </Page>
  );
}
