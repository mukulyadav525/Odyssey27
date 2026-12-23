"use client";

import { useEffect, useState } from "react";
import { pinned } from "@/content/play";
import { Box, Button, Text, Title } from "./design";
import { Field, Form } from "./Form";

type Note = { text: string; from: string };
const KEPT = "odyssey-guestbook";
const LONGEST = 90;

/** The writing half of the guestbook, and the notes pinned under it. A visitor's own note is kept in their browser. */
export function Notes() {
  const [mine, setMine] = useState<Note | null>(null);

  useEffect(() => {
    try {
      const kept = JSON.parse(localStorage.getItem(KEPT) ?? "null");
      if (typeof kept?.text === "string" && typeof kept?.from === "string") setMine(kept);
    } catch {}
  }, []);

  const pin = (answers: FormData) => {
    const text = String(answers.get("note")).trim(), from = String(answers.get("name")).trim();
    const note = { text: text.length > LONGEST ? `${text.slice(0, LONGEST - 1).trimEnd()}…` : text, from };
    setMine(note);
    try { localStorage.setItem(KEPT, JSON.stringify(note)); } catch {}
  };

  return (
    <>
      <Form at={[963, 684, 770, 712]} className="on-sheet on-cream" label="Write in the guestbook" onDone={pin} done="Pinned below. Only you can see it for now, because the guestbook is not connected yet.">
        <Title text="your turn" at={[60, 50.7]} size={84} color="#5d1004" />
        {[0, 1, 2, 3].map((n) => <Box key={n} at={[60, 214 + n * 76, 650, 2]} bg="#d9b99b" />)}
        <Field at={[60, 140, 650, 306]} className="hand-lines" type="textarea" hideLabel label="Your note" name="note" placeholder="Dear Odyssey," size={54} />
        <Field at={[60, 528, 390, 72]} label="Your name" name="name" placeholder="Name or nickname" gap={32} />
        <Button at={[490, 532, 154, 76]} size={26} bg="#a6133a" color="#fbe8cf" type="submit">Sign it</Button>
        <Text at={[60, 626, 600]} size={24} color="#8a5a48">We read notes before they go up.</Text>
      </Form>
      <ul className="hand">
        {pinned.map((sample, i) => {
          // The visitor's note takes the first place on the wall.
          const own = i === 0 && mine;
          const note = own ? { ...sample, ...own } : sample;
          return (
            <Box as="li" key={own ? `${own.from}${own.text}` : sample.from} at={[note.x, note.y, 470, 300]} bg={note.color} round={6} className="pinned" style={{ rotate: `${note.turn}deg` }} rise>
              <Box at={[222, 14, 26, 26]} bg="#a6133a" round={13} />
              <Text at={[36, 50, 400]} size={own && own.text.length > 55 ? 36 : 46} line={98} weight={700} color="#5d1004">{note.text}</Text>
              <Text at={[36, 232, 400]} size={36} line={98} weight={700} color="#a6133a">{note.from}</Text>
            </Box>
          );
        })}
      </ul>
    </>
  );
}
