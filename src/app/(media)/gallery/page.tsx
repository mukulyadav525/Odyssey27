import type { Metadata } from "next";
import { GalleryGrid } from "@/components/pages/media/GalleryGrid";
import { Page } from "@/components/Page";
import styles from "@/components/pages/media/GalleryInfiniteGrid.module.css";

export const metadata: Metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <Page tint="red" className={styles.preview}>
      <h1 className="sr">Gallery</h1>
      <GalleryGrid infinitePreview />
    </Page>
  );
}
