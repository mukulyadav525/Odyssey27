import Link from "next/link";
import { about, days, events, rupees, type FestEvent } from "@/content/events";
import { categories, categoryOf, countOf, type EventCategory } from "@/content/functions";
import { DemoForm, type Field } from "../Form";
import { Arch, Page } from "../Page";
import { Name } from "../Name";
import { Word } from "../Word";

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
  const event = events.find((item) => item.slug === slug);
  return event ? <SingleEvent event={event} /> : null;
}

function CategoryPage({ category }: { category: EventCategory }) {
  const inside = events.filter((item) => item.kind === category.kind);
  return (
    <Page tint={category.tint} className={`tone-${category.tone}`}>
      <div className="wrap event-top">
        <Arch src={category.picture} gate={category.gate} />
        <div className="stack">
          <p className="crumbs"><Link href="/events">Events</Link> / {category.name}</p>
          <h1 className="page-title"><Word text={category.word} /></h1>
          <p className="page-sub">{category.line}</p>
          <span className="tag tone-tag">{countOf(category)}</span>
          <div className="event-list">
            {inside.map((event) => (
              <Link key={event.slug} href={`/events/${event.slug}`}><Name text={event.name} /><span>{event.line}</span></Link>
            ))}
          </div>
        </div>
      </div>
      <nav className="wrap more-doors" aria-label="Other events">
        {categories.filter((item) => item.slug !== category.slug).map((item) => (
          <Link key={item.slug} href={`/events/${item.slug}`}><Arch src={item.picture} tone={item.tone} gate={item.gate} /><Word text={item.word} still /></Link>
        ))}
      </nav>
    </Page>
  );
}

function SingleEvent({ event }: { event: FestEvent }) {
  const home = categoryOf(event);
  const facts = [
    ...event.sessions.map((session) => [days[session.day - 1].name, `${session.from} to ${session.to}, ${session.venue}`]),
    ["Group size", event.group ?? "To be announced"],
    ["Prize pool", event.prize ? rupees(event.prize) : "No prize pool"],
    ["Run by", event.club],
  ];
  return (
    <Page tint={home.tint} className={`tone-${home.tone}`}>
      <div className="wrap event-top">
        <Arch src={home.picture} gate={home.gate} />
        <div className="stack">
          <p className="crumbs"><Link href="/events">Events</Link> / <Link href={`/events/${home.slug}`}>{home.name}</Link></p>
          <h1 className="page-title"><Name text={event.name} /></h1>
          <p className="page-sub">{event.line}</p>
          <p>{about(event)}</p>
          <dl className="facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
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
