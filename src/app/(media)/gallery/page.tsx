import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import { GalleryGrid } from "@/components/pages/media/GalleryGrid";
import styles from "@/components/pages/media/GalleryArc.module.css";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <Page tint="plum" className={styles.page}>
      <PageHead title="gallery" />
      <GalleryGrid curved />
      <div className={`wrap ${styles.more}`}>
        <a className="btn btn-line btn-small" href={site.instagram} target="_blank" rel="noreferrer">More photos on Instagram</a>
      </div>
    </Page>
  );
}
