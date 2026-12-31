import { categories } from "@/content/functions";
import { ratings } from "@/content/help";
import { ratingValues } from "@/lib/fest/submission-model";
import { SiteForm } from "@/components/Form";

const scores = ratingValues.map(String);

export function FeedbackForm() {
  return (
    <section className="card cream feedback">
      <SiteForm id="feedback" visitorForm="feedback" button="Send feedback" note="Festival staff read your feedback. Leave out contact details." fields={[
        { name: "rating", label: "How was the wedding?", type: "ratings", options: ratings },
        { name: "category", label: "Event category", type: "select", placeholder: "General feedback", wide: true, optional: true, options: categories.map(({ name }) => name) },
        { name: "wayfinding_rating", label: "How easy was it to find your way?", type: "select", placeholder: "1 = Very difficult · 5 = Very easy", optional: true, options: scores },
        { name: "organisation_rating", label: "How well were events organised?", type: "select", placeholder: "1 = Poor · 5 = Excellent", optional: true, options: scores },
        { name: "feedback", label: "Your feedback", type: "textarea", placeholder: "What to keep, what to fix", optional: true, maxLength: 3000 },
      ]} />
    </section>
  );
}
