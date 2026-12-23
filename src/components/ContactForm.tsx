"use client";

import { useState } from "react";
import { contact } from "@/content/help";
import { Button, Text } from "./design";
import { Field, Form } from "./Form";

const TOPICS = [[60, 129], [203, 131], [348, 246], [608, 197], [819, 119]];

export function ContactForm() {
  const [topic, setTopic] = useState(contact.topics[0]);
  return (
    <Form at={[725, 540, 1032, 800]} className="sheet" label="Write to us">
      <Field at={[60, 92, 440, 72]} label="Your name" name="name" placeholder="Full name" />
      <Field at={[532, 92, 440, 72]} label="Email address" name="email" type="email" placeholder="you@example.com" />
      <Text at={[60, 190]} size={22} line={130} weight={700} color="#5d1004" className="nowrap">What is it about?</Text>
      <div role="group" aria-label="What is it about?">
        {contact.topics.map((name, i) => {
          const on = topic === name;
          return <Button key={name} at={[TOPICS[i][0], 226, TOPICS[i][1], 59]} pressed={on} onClick={() => setTopic(name)} bg={on ? "#5d1004" : "#fff7ea"} color={on ? "#fbe8cf" : "#5d1004"} line={on ? "#5d1004" : "#c9977f"}>{name}</Button>;
        })}
      </div>
      <Field at={[60, 358, 912, 230]} label="Message" name="message" type="textarea" placeholder="Your question or message" />
      <Button at={[60, 650, 283, 80]} size={28} bg="#5d1004" color="#fbe8cf" type="submit">Send message</Button>
    </Form>
  );
}
