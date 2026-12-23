import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { Page } from "@/components/Page";
import { Questions } from "@/components/Questions";
import { Box, Button, Text, Title, place } from "@/components/design";
import { byRoad, contact, contactFaqs, trains } from "@/content/help";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Contact Us" };

const STOPS = [[330, 150], [330, 480], [590, 480], [780, 330]];

export default function Contact() {
  const details = [
    { label: "Email", y: 296, value: <a href={`mailto:${site.email}`}>{site.email}</a> },
    { label: "Phone", y: 386, value: <a href={`tel:${contact.phoneLink}`}>{contact.phone}</a> },
    { label: "Campus", y: 476, value: contact.address },
    { label: "Office hours", y: 636, value: contact.hours },
  ];
  return (
    <Page tint="indigo" end={4440} sky={4920} mandala={-1000} rosettes={[900, 3300]} out={480} flank="elephants">
      <Title as="h1" write text="contact us" at={[490, 196]} size={200} />
      <Box as="section" at={[163, 540, 560, 800]} bg="#fbe8cf" round={54}>
        <Title text="say hello" at={[56, 28]} size={88} color="#5d1004" />
        <Text at={[56, 160, 450]} size={26} line={140} color="#5d1004">Questions about events, passes or your visit? Write to us and the organising team will reply.</Text>
        <dl>
          {details.map((item) => (
            <div key={item.label}>
              <Text as="dt" at={[56, item.y]} size={20} line={130} weight={700} color="#a6133a" className="nowrap">{item.label}</Text>
              <Text as="dd" at={[56, item.y + 30, 456]} size={26} line={135} weight={500} color="#5d1004">{item.value}</Text>
            </div>
          ))}
        </dl>
        <Text at={[56, 734]} size={20} line={130} weight={700} color="#a6133a" className="nowrap socials">
          {contact.social.map((item) => item.href ? <a key={item.name} href={item.href} target="_blank" rel="noreferrer">{item.name}</a> : <span key={item.name}>{item.name}</span>)}
        </Text>
      </Box>
      <ContactForm />
      <span className="at perforation" style={place([721.5, 590, 0, 700])} />

      <Text as="h2" at={[163, 1450]} size={52} line={130} weight={700} className="nowrap">Important contacts</Text>
      <Text at={[163, 1520]} size={26} line={130} color="#d9cef0" className="nowrap">Institute numbers and emails, for anything that is not about the fest</Text>
      {contact.institute.map((item) => (
        <Box as="section" key={item.title} at={[163, item.y, 1594, item.h]} className="outline-card">
          <Text as="h3" at={[42.5, 32.5]} size={30} line={130} weight={700} color="#f0a93b" className="nowrap">{item.title}</Text>
          {item.lines.map((line, i) => <Text key={line.text} at={[478.5, 32.5 + i * 46]} size={30} line={130} weight={500} className="nowrap">{line.href ? <a href={line.href}>{line.text}</a> : line.text}</Text>)}
        </Box>
      ))}

      <Title text="find us" at={[744.8, 2140]} size={150} />
      <Box as="section" at={[163, 2350, 1594, 760]} bg="#fbe8cf" round={54} className="clip">
        <Box at={[0, 0, 990, 760]} className="keep">
        <svg className="at" style={place([0, 0, 990, 760])} viewBox="0 0 990 760" fill="none" strokeLinecap="round" role="img" aria-label="Route sketch from Nehru Place to the IIIT-Delhi main gate">
          <g stroke="#ebc79e">
            <path d="M-60 150H930" strokeWidth="48" /><path d="M330 150V820M330 480H590" strokeWidth="34" /><path d="M590 480 780 330" strokeWidth="30" />
          </g>
          <path d="M590 480 800 640" stroke="#f1d5b3" strokeWidth="26" />
          <path d="M70 150H330V480H590L760 345" stroke="#a6133a" strokeWidth="10" strokeDasharray="2 20" />
          {STOPS.map(([x, y]) => <circle key={x + y} cx={x} cy={y} r="27.5" fill="#a6133a" stroke="#fbe8cf" strokeWidth="5" />)}
        </svg>
        <div aria-hidden>
          {STOPS.map(([x, y], i) => <Text key={i} at={[x - 30, y - 17, 60]} size={26} line={130} weight={700} align="center">{i + 1}</Text>)}
          <Text at={[50, 80]} size={22} line={130} weight={700} color="#5d1004" className="nowrap">Nehru Place</Text>
          <Text at={[640, 190]} size={22} line={130} weight={500} color="#5d1004" className="nowrap">Outer Ring Road</Text>
          <Text at={[366, 192]} size={22} line={130} weight={700} color="#5d1004" className="nowrap">First flyover</Text>
          <Text at={[110, 452, 180]} size={22} line={130} weight={700} align="right" color="#5d1004">{"Govind Puri\nMetro Station"}</Text>
          <Text at={[470, 526, 130]} size={22} line={130} weight={700} color="#5d1004">Fork, keep left</Text>
          <Text at={[826, 296, 160]} size={27} line={130} weight={700} color="#a6133a">{"IIIT-Delhi\nmain gate"}</Text>
          <Text at={[50, 696]} size={20} line={130} color="#8a5a48" className="nowrap">Route sketch, not to scale</Text>
        </div>
        </Box>
        <Title as="h3" text="by road" at={[1010, 30]} size={84} color="#5d1004" />
        <ol>
          {byRoad.map((step, i) => (
            <li key={step.y}>
              <Text as="span" at={[1010, step.y]} size={26} line={130} weight={700} color="#a6133a">{i + 1}</Text>
              <Text at={[1046, step.y, 500]} size={24} color="#5d1004">{step.text}</Text>
            </li>
          ))}
        </ol>
        <Button at={[1010, 644, 373, 80]} size={28} bg="#5d1004" color="#fbe8cf" href={site.maps}>Open in Google Maps</Button>
      </Box>
      {trains.map((item, i) => (
        <Box as="section" key={item.title} at={[163 + i * 809, 3134, 785, 400]} bg="#fbe8cf" round={54}>
          <Title as="h3" text={item.title} at={[52, 20]} size={84} color="#5d1004" />
          <Text at={[52, 142, 690]} size={25} line={142} color="#5d1004">{item.text}</Text>
        </Box>
      ))}

      <Title text="help" at={[815.6, 3624]} size={150} />
      <Questions look="small" x={323} y={3834} items={contactFaqs} />
    </Page>
  );
}
