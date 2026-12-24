import { HiddenShoe } from "@/components/pages/ShoeGame";
import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { GalleryGrid } from "@/components/pages/GalleryGrid";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <Page tint="plum">
      <PageHead title="gallery" flank="elephants" />
      <HiddenShoe />
      <GalleryGrid />
      <section className="wrap card cream strip">
        <div><h2 className="mid">More photos and videos from every edition</h2><p>We post them on Instagram through the year.</p></div>
        <a className="btn btn-maroon" href={site.instagram} target="_blank" rel="noreferrer">Follow {site.handle}</a>
      </section>
    </Page>
  );
}
