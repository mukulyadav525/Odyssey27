import Link from "next/link";
import { allEvents, categories, type Competition, type EventCategory } from "@/content/functions";
import { DemoForm, type Field } from "../Form";
import { Arch, Draft, Page } from "../Page";
import { Word } from "../Word";

const tba = "To be announced";

const groupFields: Field[] = [
  { name: "group", label: "Group name", placeholder: "What do we announce you as?" },
  { name: "lead", label: "Group lead", placeholder: "Full name" },
  { name: "email", label: "Email address", type: "email", placeholder: "you@example.com" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "10-digit number" },
  { name: "college", label: "College", placeholder: "Your college or school" },
  { name: "people", label: "Number of people", type: "number", placeholder: "How many of you?" },
];

export function EventPage({ slug }: { slug: string }) {
  const category = categories.find((item) => item.slug === slug);
  if (category) return <CategoryPage category={category} />;
  const event = allEvents.find((item) => item.slug === slug);
  return event ? <SingleEvent event={event} /> : null;
}

function CategoryPage({ category }: { category: EventCategory }) {
  const events = allEvents.filter((item) => item.kind === category.kind);
  return (
    <Page tint="indigo">
      <div className="wrap event-top">
        <Arch src={category.picture} />
        <div className="stack">
          <p className="crumbs"><Link href="/events">Events</Link> / {category.name}</p>
          <h1 className="page-title"><Word text={category.word} /></h1>
          <p className="page-sub">{category.line}</p>
          <div className="event-list">
            {events.map((event) => (
              <Link key={event.slug} href={`/events/${event.slug}`}><Word text={event.name} still /><span>{event.line}</span></Link>
            ))}
            {events.length === 0 && <p>The {category.name.toLowerCase()} line-up is still being decided. It goes up here first.</p>}
          </div>
          <Draft>Draft list. The events team confirms the final line-up.</Draft>
        </div>
      </div>
      <nav className="wrap more-doors" aria-label="Other events">
        {categories.filter((item) => item.slug !== category.slug).map((item) => (
          <Link key={item.slug} href={`/events/${item.slug}`}><Arch src={item.picture} /><Word text={item.word} still /></Link>
        ))}
      </nav>
    </Page>
  );
}

function SingleEvent({ event }: { event: Competition }) {
  const home = categories.find((item) => item.kind === event.kind);
  const facts = [["Day", event.day], ["Venue", event.where], ["Group size", event.team], ["Prizes", event.prize]];
  return (
    <Page tint="indigo">
      <div className="wrap event-top">
        <Arch src={home?.picture ?? "/img/dance.webp"} />
        <div className="stack">
          <p className="crumbs"><Link href="/events">Events</Link> / <Link href={`/events/${home?.slug ?? ""}`}>{home?.name}</Link></p>
          <h1 className="page-title"><Word text={event.name} /></h1>
          <p className="page-sub">{event.line}</p>
          <dl className="facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value ?? tba}</dd></div>)}
          </dl>
          <div className="btns">
            <a className="btn btn-cream" href="#register">Register</a>
            <Link className="btn btn-line" href="/code-of-conduct">Read the rules</Link>
          </div>
        </div>
      </div>
      <section id="register" className="wrap ticket cream top-gap">
        <div className="ticket-side stack">
          <h2 className="heading"><Word text="register" still /></h2>
          <p>One form for the whole group. The group lead fills it in.</p>
          <p className="label accent">You need an Odyssey pass to take part.</p>
          <Link className="btn btn-line btn-small" href="/passes">See passes</Link>
        </div>
        <div className="ticket-main"><DemoForm id="event" fields={groupFields} button="Send registration" note="We reply by email with your slot." /></div>
      </section>
    </Page>
  );
}
