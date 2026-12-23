import type { Metadata } from "next";
import { Film } from "@/components/Film";
import { Page } from "@/components/Page";
import { Box, Button, Note, Title } from "@/components/design";
import { films, mainFilm } from "@/content/fest";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Aftermovies" };

export default function Aftermovies() {
  return (
    <Page tint="indigo" end={2380} sky={2910} mandala={-855} rosettes={[1000]}>
      <Title as="h1" write text="aftermovies" at={[487.5, 214.4]} size={180} />
      <Film film={mainFilm} at={[163, 470, 1594, 860]} big>
        <Box at={[56, 815, 1482, 6]} bg="#fbe8cf" round={3} /><Box at={[56, 815, 420, 6]} bg="#f0a93b" round={3} />
      </Film>
      <Title write text="more films" at={[163, 1433.8]} size={110} />
      {films.map((film, i) => <Film key={film.title} film={film} at={[[163, 821, 1139, 1457][i], 1590, i ? 300 : 640, 480]} />)}
      <Note at={[163, 2098, 673, 46]}>Film stills are placeholders until the final cuts are uploaded.</Note>
      <Button at={[163, 2170, 366, 81]} size={28} href={site.instagram}>Follow {site.handle}</Button>
      <Button at={[540, 2170, 259, 85]} size={28} bg="transparent" color="#fbe8cf" line="#fbe8cf" href="/past-editions">Past editions</Button>
    </Page>
  );
}
