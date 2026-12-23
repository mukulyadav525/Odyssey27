import type { Metadata } from "next";
import { Field, Form } from "@/components/Form";
import { LostList } from "@/components/LostList";
import { Page } from "@/components/Page";
import { Box, Button, Note, Text, Title } from "@/components/design";

export const metadata: Metadata = { title: "Lost & Found" };

export default function LostAndFound() {
  return (
    <Page tint="plum" end={2400} sky={2930} mandala={-845} rosettes={[1100]}>
      <Title as="h1" write text="lost and found" at={[337, 226]} size={200} />
      <Text at={[460, 490, 1000]} size={32} weight={500} align="center">Somebody’s dupatta. Somebody’s charger. Maybe yours.</Text>
      <LostList />
      <Form at={[163, 1620, 790, 560]} className="report" label="Report something lost">
        <Text as="h2" at={[48, 44]} size={48} weight={800} tight color="#f0a93b" className="nowrap">Lost something?</Text>
        <Text at={[48, 112, 660]} size={28} weight={500}>Tell us what it looks like. We’ll message you if it turns up.</Text>
        <Field at={[48, 205, 694, 90]} size={28} hideLabel label="What is it?" name="item" placeholder="What is it?" />
        <Field at={[48, 311, 694, 90]} size={28} hideLabel label="Where did you last have it?" name="where" placeholder="Where did you last have it?" />
        <Button at={[48, 440, 198, 81]} size={28} bg="#f0a93b" type="submit">Report it</Button>
      </Form>
      <Box as="section" at={[967, 1620, 790, 560]} bg="#fbe8cf" round={32}>
        <Text as="h2" at={[48, 44]} size={48} weight={800} tight color="#5d1004" className="nowrap">Found something?</Text>
        <Text at={[48, 112, 660]} size={30} color="#5d1004">Hand it to any volunteer or the help desk. They’ll tag it and put it up here within the hour.</Text>
        <Text at={[48, 250, 660]} size={30} weight={700} color="#a6133a">To claim an item, bring your pass and one detail only the owner would know.</Text>
        <Button at={[48, 440, 327, 81]} size={28} bg="#5d1004" color="#fbe8cf" href="/map">Find the help desk</Button>
      </Box>
      <Note at={[163, 2230, 188, 46]}>Sample items.</Note>
    </Page>
  );
}
