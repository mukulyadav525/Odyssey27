import type { Metadata } from "next";
import { Diary } from "@/components/Diary";
import { Page } from "@/components/Page";
import { Button, Note, Text, Title } from "@/components/design";

export const metadata: Metadata = { title: "My Registrations" };

export default function MyRegistrations() {
  return (
    <Page tint="indigo" end={1750} sky={2280} mandala={-1170} rosettes={[900]}>
      <Title as="h1" write text="my registrations" at={[150, 208.6]} size={170} />
      <Text at={[170, 464, 1000]} size={36} weight={500}>Four events, two days, one clash to sort out.</Text>
      <Note at={[1560, 300, 211, 46]}>Sample account</Note>
      <Diary />
      <Button at={[163, 1550, 424, 81]} size={28} href="/my-passes">Show my pass at the gate</Button>
    </Page>
  );
}
