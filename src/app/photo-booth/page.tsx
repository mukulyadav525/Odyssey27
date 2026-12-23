import type { Metadata } from "next";
import { Booth } from "@/components/Booth";
import { Page } from "@/components/Page";
import { Text, Title } from "@/components/design";

export const metadata: Metadata = { title: "Digital Photo Booth" };

export default function PhotoBooth() {
  return (
    <Page tint="plum" end={2010} sky={2540} mandala={-1040} rosettes={[1000]}>
      <Title as="h1" write text="photo booth" at={[418, 216]} size={200} />
      <Text at={[460, 470, 1000]} size={32} weight={500} align="center">Dress up, look up, hold it.</Text>
      <Booth />
      <Text at={[163, 1840, 900]} size={26}>Your photo stays on your phone until you choose to share it.</Text>
    </Page>
  );
}
