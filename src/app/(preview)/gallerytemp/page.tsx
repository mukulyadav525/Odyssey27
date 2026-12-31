import type { Metadata } from "next";
import { GalleryGrid } from "@/components/pages/media/GalleryGrid";
import { Page } from "@/components/Page";
import { Wordmark } from "@/components/Wordmark";
import { galleryPreview } from "@/content/fest";
import styles from "@/components/pages/media/GalleryWall.module.css";

export const metadata: Metadata = {
  title: "Gallery preview",
  robots: { index: false, follow: false },
};

export default function GalleryPreview() {
  return (
    <Page tint="plum" className={styles.preview}>
      <header className={styles.masthead}>
        <h1>{galleryPreview.title}</h1>
        <div className={styles.sign}><Wordmark /></div>
      </header>
      <GalleryGrid baraatPreview />
    </Page>
  );
}
