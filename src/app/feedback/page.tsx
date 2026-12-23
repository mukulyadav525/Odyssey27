import type { Metadata } from "next";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Button, Text, Title, place } from "@/components/design";
import { events } from "@/content/events";
import { ratings } from "@/content/help";

export const metadata: Metadata = { title: "Feedback" };

export default function Feedback() {
  return (
    <Page tint="plum" end={1640} sky={2232} mandala={-1140} rosettes={[800]} out={480} flank="elephants">
      <Title as="h1" write text="feedback" at={[578.5, 196]} size={200} />
      <Text at={[460, 456, 1000]} size={32} line={130} weight={500} align="center">Tell us what to keep and what to fix for next year.</Text>
      <Form at={[363, 570, 1194, 860]} className="sheet" label="Feedback">
        <fieldset>
          <Text as="legend" at={[80, 60]} size={36} line={130} weight={700} color="#5d1004" className="nowrap">How was the wedding?</Text>
          {ratings.map((name, i) => (
            <label key={name} className="rating">
              <input type="radio" name="rating" value={i + 1} defaultChecked={i === 3} className="at" style={place([113 + i * 212, 130, 120, 120])} />
              <Text as="span" at={[113 + i * 212, 160, 120]} size={44} line={130} weight={700} align="center" color="#5d1004">{i + 1}</Text>
              <Text as="span" at={[73 + i * 212, 262, 200]} size={24} line={130} weight={500} align="center" color="#5d1004">{name}</Text>
            </label>
          ))}
        </fieldset>
        <Field at={[80, 376, 1034, 72]} label="What did you come for?" name="event" type="select" placeholder="Pick an event" options={events.map((event) => event.name)} />
        <Field at={[80, 516, 1034, 190]} label="Your feedback" name="feedback" type="textarea" placeholder="What should we keep? What should we fix?" />
        <Button at={[80, 746, 298, 81]} size={30} bg="#5d1004" color="#fbe8cf" type="submit">Send feedback</Button>
        <Text at={[400, 766]} size={26} line={130} color="#5d1004" className="nowrap">You can leave your name out.</Text>
      </Form>
    </Page>
  );
}
