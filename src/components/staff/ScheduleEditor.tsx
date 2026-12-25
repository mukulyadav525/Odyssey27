"use client";

import { useState, type FormEvent } from "react";
import { categories, type Announcement, type EventRecord, type SessionRecord } from "@/lib/fest/model";
import { clockInput, clockTime } from "@/lib/fest/presentation";
import { Actions, Check, EditorHeading, Field, Select, TextArea, checked, number, string, timeMinutes } from "./fields";

type Save = (path: string, input: unknown, edit?: boolean) => Promise<boolean>;
type Slot = { event: EventRecord; session: SessionRecord };

const rowId = ({ event, session }: Slot) => `odd-session-${event.id}-${encodeURIComponent(session.id)}`;
const byTime = (a: Slot, b: Slot) => a.session.dayIndex - b.session.dayIndex
  || a.session.startMinute - b.session.startMinute || a.session.sortOrder - b.session.sortOrder;
const newSession = (): SessionRecord => ({
  id: crypto.randomUUID(), dayIndex: 0, startMinute: 600, endMinute: 660, venue: "", isCancelled: false, sortOrder: 0,
});
const endInput = (minutes: number) => minutes === 1440 ? "00:00" : clockInput(minutes);
const endMinutes = (value: string) => value === "00:00" ? 1440 : timeMinutes(value);

function slugFor(name: string) {
  return name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function ScheduleEditor({ events, save, busy, editGuard }: {
  events: EventRecord[]; save: Save; busy: boolean; editGuard: (dirty: boolean) => void;
}) {
  const [day, setDay] = useState("");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [archived, setArchived] = useState(false);
  const [editor, setEditor] = useState<{ event: EventRecord | null; session?: SessionRecord } | null>(null);
  const [shift, setShift] = useState(false);
  const slots = events.filter((event) => !event.isArchived).flatMap((event) =>
    event.sessions.map((session) => ({ event, session }))).sort(byTime);
  const venueNames = [...new Set(slots.map(({ session }) => session.venue))].sort();
  const clashes = (slot: Slot, rows: Slot[]) => slot.session.isCancelled ? [] : rows.filter((other) =>
    (other.event.id !== slot.event.id || other.session.id !== slot.session.id) && !other.session.isCancelled
    && slot.session.dayIndex === other.session.dayIndex && slot.session.venue.toLowerCase() === other.session.venue.toLowerCase()
    && slot.session.startMinute < other.session.endMinute && other.session.startMinute < slot.session.endMinute);
  const showEvent = (event: EventRecord) => event.isArchived === archived && (!category || category === event.category);
  const matches = ({ event, session }: Slot) => showEvent(event) && (!day || session.dayIndex === Number(day))
    && `${event.name} ${event.club} ${session.venue}`.toLowerCase().includes(query.toLowerCase());
  const visible = (archived ? events.filter((event) => event.isArchived).flatMap((event) => event.sessions.map((session) => ({ event, session }))).sort(byTime) : slots).filter(matches);
  const unscheduled = events.filter((event) => showEvent(event) && !event.sessions.length && !day
    && `${event.name} ${event.club}`.toLowerCase().includes(query.toLowerCase()));
  const close = () => { setEditor(null); setShift(false); editGuard(false); };
  const openEditor = (next: typeof editor, showShift = false) => {
    if ((editor || shift) && !window.confirm("Discard unsaved changes?")) return;
    setEditor(next);
    setShift(showShift);
    editGuard(Boolean(next || showShift));
  };

  return (
    <>
      <Actions>
        <button className="odd-primary" onClick={() => openEditor({ event: null })}>Add event</button>
        <button onClick={() => openEditor(null, !shift)}>Shift schedule</button>
      </Actions>
      {shift && <ShiftEditor slots={slots} overlaps={(slot, rows) => clashes(slot, rows).length > 0} busy={busy} save={save} close={close} />}
      {editor && (editor.event && editor.session
        ? <SessionEditor key={editor.session.id} event={editor.event} session={editor.session} save={save} busy={busy} close={close} />
        : <EventEditor key={editor.event?.id ?? "new"} event={editor.event} save={save} busy={busy} close={close} />)}
      <datalist id="odd-venues">{venueNames.map((venue) => <option key={venue} value={venue} />)}</datalist>
      <div className="odd-fields odd-filters">
        <Field label="Search schedule" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Select label="Day" value={day} onChange={(event) => setDay(event.target.value)}>
          <option value="">All days</option><option value="0">Day 1</option><option value="1">Day 2</option>
        </Select>
        <Select label="Category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>{categories.map((value) => <option key={value}>{value}</option>)}
        </Select>
        <Check label="Archived events" checked={archived} onChange={(event) => setArchived(event.target.checked)} />
      </div>
      <ul className="odd-list">
        {visible.map((slot) => {
          const { event, session } = slot;
          return <li key={rowId(slot)} id={rowId(slot)} tabIndex={-1}>
            <div><strong>{event.name}</strong><span>Day {session.dayIndex + 1} · {clockTime(session.startMinute)}–{clockTime(session.endMinute)} · {session.venue}</span>
              {session.isCancelled && <span>Cancelled</span>}
              {clashes(slot, slots).map((other) => visible.includes(other)
                ? <a key={rowId(other)} className="odd-warning" href={`#${rowId(other)}`}>Venue overlap · {other.event.name}</a>
                : <span key={rowId(other)} className="odd-warning">Venue overlap · {other.event.name}</span>)}
            </div>
            <Actions>
              {session.venue && <button onClick={() => openEditor({ event, session })}>Move venue</button>}
              <button onClick={() => openEditor({ event })}>Edit event</button>
            </Actions>
          </li>;
        })}
        {unscheduled.map((event) => <li key={event.id}><div><strong>{event.name}</strong><span>No sessions</span></div>
          <button onClick={() => openEditor({ event })}>Edit event</button></li>)}
      </ul>
      {!visible.length && !unscheduled.length && <p>No matching events.</p>}
    </>
  );
}

function EventEditor({ event, save, busy, close }: { event: EventRecord | null; save: Save; busy: boolean; close: () => void }) {
  const [sessions, setSessions] = useState(event?.sessions ?? [newSession()]);
  const [name, setName] = useState(event?.name ?? "");
  const [slug, setSlug] = useState<string | null>(null);

  async function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const form = new FormData(formEvent.currentTarget);
    const prize = string(form, "prizeRupees");
    const data = {
      slug: string(form, "slug") || event?.slug, name, category: string(form, "category"),
      club: string(form, "club"), summary: string(form, "summary"), description: string(form, "description"),
      entry: string(form, "entry") || null, groupLabel: string(form, "groupLabel") || null,
      prizeRupees: prize ? Number(prize) : null, isArchived: checked(form, "archived"),
      updatedAtMs: event?.updatedAtMs, sessions,
    };
    if (await save(event ? `events/${event.id}` : "events", data, Boolean(event))) close();
  }

  return <form className="odd-editor" onSubmit={submit}>
    <EditorHeading>{event ? `Edit ${event.name}` : "Add event"}</EditorHeading>
    <div className="odd-fields">
      <Field label="Event name" value={name} onChange={(change) => setName(change.target.value)} required maxLength={200} />
      <Field label="URL slug" name="slug" value={event?.slug ?? slug ?? slugFor(name)} onChange={(change) => setSlug(change.target.value)} readOnly={Boolean(event)} required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
      <Select label="Category" name="category" defaultValue={event?.category}>{categories.map((value) => <option key={value}>{value}</option>)}</Select>
      <Field label="Club" name="club" defaultValue={event?.club} required />
      <Select label="Entry" name="entry" defaultValue={event?.entry ?? ""}><option value="">To be announced</option><option value="open">Open</option><option value="shortlisted">Shortlisted</option></Select>
      <Field label="Group size" name="groupLabel" defaultValue={event?.groupLabel ?? ""} />
      <Field label="Prize pool (INR)" name="prizeRupees" type="number" min={0} defaultValue={event?.prizeRupees ?? ""} />
      <Check label="Archived" name="archived" defaultChecked={event?.isArchived} />
    </div>
    <TextArea label="Summary" name="summary" defaultValue={event?.summary} rows={2} />
    <TextArea label="Description" name="description" defaultValue={event?.description} rows={4} />
    <h3>Sessions</h3>
    {sessions.map((session, index) => <fieldset key={session.id} className="odd-fields">
      <legend>Session {index + 1}</legend>
      <SessionFields session={session} update={(patch) => setSessions((list) => list.map((item) => item.id === session.id ? { ...item, ...patch } : item))} />
      <button type="button" onClick={() => setSessions((list) => list.filter((item) => item.id !== session.id))}>Remove session</button>
    </fieldset>)}
    <Actions>
      <button type="button" onClick={() => setSessions((list) => [...list, newSession()])}>Add session</button>
      <button className="odd-primary" disabled={busy}>Save changes</button>
      <button type="button" onClick={close}>Cancel</button>
    </Actions>
  </form>;
}

function SessionFields({ session, update }: { session: SessionRecord; update: (patch: Partial<SessionRecord>) => void }) {
  return <>
    <Select label="Day" value={session.dayIndex} onChange={(event) => update({ dayIndex: Number(event.target.value) })}><option value="0">Day 1</option><option value="1">Day 2</option></Select>
    <Field label="Starts" type="time" value={clockInput(session.startMinute)} onChange={(event) => event.target.value && update({ startMinute: timeMinutes(event.target.value) })} required />
    <Field label="Ends" type="time" value={endInput(session.endMinute)} onChange={(event) => event.target.value && update({ endMinute: endMinutes(event.target.value) })} required />
    <Field label="Venue" list="odd-venues" value={session.venue} onChange={(event) => update({ venue: event.target.value })} required />
    <Field label="Order" type="number" min={0} value={session.sortOrder} onChange={(event) => update({ sortOrder: Number(event.target.value) })} />
    <Check label="Cancelled" checked={session.isCancelled} onChange={(event) => update({ isCancelled: event.target.checked })} />
  </>;
}

function SessionEditor({ event, session, save, busy, close }: {
  event: EventRecord; session: SessionRecord; save: Save; busy: boolean; close: () => void;
}) {
  const [current, setCurrent] = useState(session);
  const [announce, setAnnounce] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const changeText = current.venue !== session.venue ? `${event.name} has moved from ${session.venue} to ${current.venue}.`
    : `Check the schedule for the latest time and venue for ${event.name}.`;
  async function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const form = new FormData(formEvent.currentTarget);
    const announcement: Omit<Announcement, "id" | "createdAtMs" | "updatedAtMs" | "eventId"> | undefined =
      announce ? { title: string(form, "title"), message: message ?? changeText, severity: "urgent",
        startsAtMs: null, expiresAtMs: null, isActive: true, sortOrder: 0 } : undefined;
    if (await save(`events/${event.id}/sessions/${session.id}`, { ...current, updatedAtMs: event.updatedAtMs, announcement }, true)) close();
  }
  return <form className="odd-editor" onSubmit={submit}>
    <EditorHeading>Move venue · {event.name}</EditorHeading>
    <div className="odd-fields"><SessionFields session={current} update={(patch) => setCurrent({ ...current, ...patch })} /></div>
    <Check label="Post urgent announcement" checked={announce} onChange={(change) => setAnnounce(change.target.checked)} />
    {announce && <>
      <Field label="Title" name="title" defaultValue={`${event.name}: schedule change`} required />
      <TextArea label="Message" value={message ?? changeText} onChange={(change) => setMessage(change.target.value)} required />
    </>}
    <Actions><button className="odd-primary" disabled={busy}>{announce ? "Save and announce" : "Save changes"}</button><button type="button" onClick={close}>Cancel</button></Actions>
  </form>;
}

function ShiftEditor({ slots, overlaps, busy, save, close }: {
  slots: Slot[]; overlaps: (slot: Slot, all: Slot[]) => boolean; busy: boolean; save: Save; close: () => void;
}) {
  const [preview, setPreview] = useState<{ entries: Slot[]; difference: number } | null>(null);
  const shifted = (slot: Slot, difference: number): Slot => ({
    event: slot.event, session: { ...slot.session, startMinute: slot.session.startMinute + difference, endMinute: slot.session.endMinute + difference },
  });
  const invalid = preview?.entries.some(({ session }) => session.startMinute + preview.difference < 0 || session.endMinute + preview.difference > 1440);
  const selected = new Set(preview?.entries.map(rowId));
  const adjusted = preview ? slots.map((slot) => selected.has(rowId(slot)) ? shifted(slot, preview.difference) : slot) : slots;
  return <form className="odd-editor" onChange={() => setPreview(null)} onSubmit={(event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const category = string(form, "category");
    const cutoff = string(form, "after");
    setPreview({ entries: slots.filter((slot) => !slot.session.isCancelled && slot.session.dayIndex === number(form, "day")
      && (!category || slot.event.category === category) && (!cutoff || slot.session.startMinute >= timeMinutes(cutoff))),
      difference: number(form, "direction") * number(form, "minutes") });
  }}>
    <EditorHeading>Shift schedule</EditorHeading>
    <div className="odd-fields">
      <Select label="Day" name="day"><option value="0">Day 1</option><option value="1">Day 2</option></Select>
      <Select label="Category" name="category"><option value="">All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</Select>
      <Field label="Starting at or after" name="after" type="time" />
      <Select label="Direction" name="direction"><option value="1">Later</option><option value="-1">Earlier</option></Select>
      <Field label="Minutes" name="minutes" type="number" min={1} max={720} defaultValue={30} required />
    </div>
    <Actions><button>Preview shift</button><button type="button" onClick={close}>Cancel</button></Actions>
    {preview && <>
      {!preview.entries.length && <p>No sessions match.</p>}
      {invalid && <p role="alert">One or more sessions would move outside the selected day.</p>}
      <ul className="odd-list">{preview.entries.map((slot) => {
        const moved = shifted(slot, preview.difference);
        return <li key={`${slot.event.id}-${slot.session.id}`}>
          <strong>{slot.event.name}</strong><span>{clockTime(slot.session.startMinute)}–{clockTime(slot.session.endMinute)} → {moved.session.startMinute >= 0 && moved.session.endMinute <= 1440 ? `${clockTime(moved.session.startMinute)}–${clockTime(moved.session.endMinute)}` : "Outside day"}</span>
          {overlaps(moved, adjusted) && <span className="odd-warning">Venue overlap</span>}
        </li>;
      })}</ul>
      <button type="button" className="odd-primary" disabled={busy || invalid || !preview.entries.length} onClick={async () => {
        const sessions = preview.entries.map(({ event, session }) => ({
          eventId: event.id, sessionId: session.id, dayIndex: session.dayIndex, currentStartMinute: session.startMinute,
          currentEndMinute: session.endMinute, startMinute: session.startMinute + preview.difference, endMinute: session.endMinute + preview.difference,
        }));
        if (await save("schedule/shift", { sessions })) close();
      }}>Apply shift</button>
    </>}
  </form>;
}
