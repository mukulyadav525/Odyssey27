import type { Metadata } from "next";
import { Notes } from "@/components/Notes";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";
import { signatures } from "@/content/play";

export const metadata: Metadata = { title: "Guestbook" };

export default function Guestbook() {
  return (
    <Page tint="red" end={2500} sky={3030} mandala={-795} rosettes={[900]} flank="elephants">
      <Title as="h1" write text="guestbook" at={[476, 221.8]} size={210} />
      <Text at={[410, 500, 1100]} size={32} weight={500} align="center">Every wedding has one. Write something the couple will find years later.</Text>
      <Box as="section" label="The guestbook" at={[163, 660, 1594, 760]} bg="#5d1004" round={24}>
        <Box at={[24, 24, 770, 712]} bg="#fff3dc" round={10} />
        <Box at={[800, 24, 770, 712]} bg="#fff3dc" round={10} />
        <Box at={[740, 24, 120, 712]} className="gutter" />
        {signatures.map((note) => (
          <div key={note.from} className="hand on-sheet on-cream">
            <Text at={[80, note.y, 640]} size={note.size} line={98} weight={700} color={note.color}>{note.text}</Text>
            <Text at={[80, note.fromY, 640]} size={42} line={98} weight={700} color="#a6133a">{note.from}</Text>
          </div>
        ))}
      </Box>
      <Notes />
      <Note at={[163, 2300, 489, 46]}>Sample notes, to be replaced by real ones.</Note>
      <Button at={[1500, 2290, 245, 81]} size={28} href="/photo-booth">Add a photo</Button>
    </Page>
  );
}
