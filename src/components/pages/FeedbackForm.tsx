"use client";

import { useState } from "react";
import { allEvents, categories } from "@/content/functions";
import { ratings } from "@/content/help";
import { DemoForm } from "../Form";

export function FeedbackForm() {
  const [rating, setRating] = useState(0);
  return (
    <section className="card cream feedback">
      <fieldset>
        <legend className="big">How was the wedding?</legend>
        <div className="ratings">{ratings.map((name, i) => <label key={name}><input type="radio" name="rating" checked={rating === i + 1} onChange={() => setRating(i + 1)} /><span><b>{i + 1}</b>{name}</span></label>)}</div>
      </fieldset>
      <DemoForm id="feedback" button="Send feedback" note="You can leave your name out." fields={[
        { name: "event", label: "What did you come for?", type: "select", placeholder: "Pick an event", options: [...allEvents.map((item) => item.name[0].toUpperCase() + item.name.slice(1)), ...categories.map((item) => item.name)] },
        { name: "name", label: "Your name", placeholder: "Only if you want to", optional: true },
        { name: "feedback", label: "Your feedback", type: "textarea", placeholder: "What to keep, what to fix" },
      ]} />
    </section>
  );
}
