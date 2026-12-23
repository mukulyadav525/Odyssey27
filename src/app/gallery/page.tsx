import type { Metadata } from "next";
import { GalleryWall } from "@/components/GalleryWall";
import { Page } from "@/components/Page";
import { Box, Button, Text, Title } from "@/components/design";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Gallery" };

export default function Gallery() {
  return (
    <Page tint="plum" end={2420} sky={3060} mandala={-1080} rosettes={[870]} out={480} flank="elephants">
      <Title as="h1" write text="gallery" at={[650, 196]} size={200} />
      <GalleryWall />
      <Box at={[160, 2110, 1600, 230]} bg="#fbe8cf" round={54}>
        <Text as="h2" at={[60, 56, 900]} size={44} line={130} weight={700} color="#5d1004">More photos and videos from every edition</Text>
        <Text at={[60, 128, 900]} size={28} line={130} color="#5d1004">We post them on Instagram through the year.</Text>
        <Button at={[1177.6, 76, 362.4, 75.2]} size={28} bg="#5d1004" color="#fbe8cf" href={site.instagram}>Follow {site.handle}</Button>
      </Box>
    </Page>
  );
}
