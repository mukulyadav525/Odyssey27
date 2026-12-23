import { Page } from "@/components/Page";
import { Button, Text, Title } from "@/components/design";

export default function NotFound() {
  return (
    <Page tint="plum" end={1100} sky={1640} mandala={-1200} flank="elephants">
      <Title as="h1" text="page not found" at={[430, 220]} size={150} />
      <Text at={[460, 480, 1000]} size={32} align="center">There is no page at this address.</Text>
      <Button at={[810, 580, 300, 76]} href="/">Go to Home</Button>
    </Page>
  );
}
