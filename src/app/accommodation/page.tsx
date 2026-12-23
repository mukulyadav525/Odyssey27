import type { Metadata } from "next";
import Link from "next/link";
import { Field, Form } from "@/components/Form";
import { Page } from "@/components/Page";
import { Box, Button, Text, Title, place } from "@/components/design";
import { stay } from "@/content/getting-here";

export const metadata: Metadata = { title: "Accommodation" };

export default function Accommodation() {
  return (
    <Page tint="indigo" end={1540} sky={2232} mandala={-1190} rosettes={[800]} out={480} flank="elephants">
      <Title as="h1" write text="your stay" at={[524.5, 196]} size={200} />
      <Text at={[460, 482, 1000]} size={32} line={130} weight={500} align="center">Coming from outside Delhi? Ask for a place to stay during the fest.</Text>
      <Box at={[163, 570, 560, 760]} bg="#fbe8cf" round={54}>
        <Text as="h2" at={[56, 52]} size={40} line={130} weight={700} color="#5d1004" className="nowrap">Before you ask</Text>
        <dl>
          {stay.map((item, i) => (
            <Box key={item.label} at={[56, 136 + i * 102, 450, 98]}>
              <Text as="dt" at={[0, 0]} size={22} line={130} weight={700} color="#a6133a">{item.label}</Text>
              <Text as="dd" at={[0, 30, 450]} size={26} line={130} weight={500} color="#5d1004">{item.text}</Text>
            </Box>
          ))}
        </dl>
      </Box>
      <Form at={[725, 570, 1032, 760]} className="sheet" label="Ask for a place to stay">
        <Field at={[60, 86, 440, 72]} label="Your name" name="name" placeholder="Full name" />
        <Field at={[532, 86, 440, 72]} label="College" name="college" placeholder="Your college" />
        <Field at={[60, 226, 440, 72]} label="Email address" name="email" type="email" placeholder="you@example.com" />
        <Field at={[532, 226, 440, 72]} label="Phone" name="phone" type="tel" placeholder="10-digit number" />
        <Field at={[60, 366, 440, 72]} label="Arriving" name="arriving" type="select" placeholder="Choose a date" options={["29 January", "30 January", "31 January"]} />
        <Field at={[532, 366, 440, 72]} label="Leaving" name="leaving" type="select" placeholder="Choose a date" options={["30 January", "31 January", "1 February"]} />
        <Field at={[60, 506, 440, 72]} label="How many guests?" name="guests" type="number" placeholder="1" />
        <Button at={[60, 630, 292, 81]} size={30} bg="#5d1004" color="#fbe8cf" type="submit">Request a stay</Button>
        <Text at={[380, 650]} size={26} line={130} color="#5d1004" className="nowrap">This is a request, not a booking.</Text>
      </Form>
      <span className="at perforation" style={place([721.5, 620, 0, 660])} />
      <Text at={[163, 1390]} size={28} line={130} weight={500} className="nowrap"><Link href="/travel">How to reach the campus</Link></Text>
    </Page>
  );
}
