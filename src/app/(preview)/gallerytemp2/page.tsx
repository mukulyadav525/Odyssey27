import type { Metadata } from "next";
import { GalleryGrid } from "@/components/pages/media/GalleryGrid";
import { Page } from "@/components/Page";
import { Word } from "@/components/Word";
import { infiniteGallery } from "@/content/fest";
import styles from "@/components/pages/media/GalleryInfiniteGrid.module.css";

export const metadata: Metadata = {
  title: infiniteGallery.title,
  robots: { index: false, follow: false },
};

export default function InfiniteGalleryPreview() {
  return (
    <Page tint="red" className={styles.preview}>
      <h1 className={styles.heading}><Word text="gallery" /></h1>
      <GalleryGrid infinitePreview />
    </Page>
  );
}
