import type { Metadata } from "next";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";
import { pinned, signatures } from "@/content/play";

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
        <Form at={[800, 24, 770, 712]} className="on-sheet on-cream" label="Write in the guestbook">
          <Title text="your turn" at={[60, 50.7]} size={84} color="#5d1004" />
          {[0, 1, 2, 3].map((n) => <Box key={n} at={[60, 214 + n * 76, 650, 2]} bg="#d9b99b" />)}
          <Field at={[60, 140, 650, 306]} className="hand-lines" type="textarea" hideLabel label="Your note" name="note" placeholder="Dear Odyssey," size={54} />
          <Field at={[60, 528, 390, 72]} label="Your name" name="name" placeholder="Name or nickname" gap={32} />
          <Button at={[490, 532, 154, 76]} size={26} bg="#a6133a" color="#fbe8cf" type="submit">Sign it</Button>
          <Text at={[60, 626, 600]} size={24} color="#8a5a48">We read notes before they go up.</Text>
        </Form>
      </Box>
      <ul className="hand">
        {pinned.map((note) => (
          <Box as="li" key={note.from} at={[note.x, note.y, 470, 300]} bg={note.color} round={6} className="pinned" style={{ rotate: `${note.turn}deg` }} rise>
            <Box at={[222, 14, 26, 26]} bg="#a6133a" round={13} />
            <Text at={[36, 50, 400]} size={46} line={98} weight={700} color="#5d1004">{note.text}</Text>
            <Text at={[36, 232, 400]} size={36} line={98} weight={700} color="#a6133a">{note.from}</Text>
          </Box>
        ))}
      </ul>
      <Note at={[163, 2300, 489, 46]}>Sample notes, to be replaced by real ones.</Note>
      <Button at={[1500, 2290, 245, 81]} size={28} href="/photo-booth">Add a photo</Button>
    </Page>
  );
}
