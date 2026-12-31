import type { Metadata } from "next";
import { Page, PageHead } from "@/components/Page";
import styles from "@/components/pages/media/GalleryRibbon.module.css";
import { GalleryGrid } from "@/components/pages/media/GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery · Past editions",
  robots: { index: false, follow: false },
};

export default function GalleryRibbonPreview() {
  return (
    <Page tint="plum" className={styles.preview}>
      <PageHead title="gallery" sub="Odyssey through the years. Select a photo to see it up close." />
      <GalleryGrid ribbonPreview />
    </Page>
  );
}
