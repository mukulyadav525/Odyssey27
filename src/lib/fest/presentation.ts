import { type FestEvent } from "@/content/events";
import type { EventRecord } from "./model";

export function clockTime(minutes: number) {
  const hour = Math.floor(minutes / 60) % 24;
  const remainder = minutes % 60;
  return `${hour % 12 || 12}${remainder ? `:${String(remainder).padStart(2, "0")}` : ""} ${hour < 12 ? "am" : "pm"}`;
}

export function clockInput(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function eventViews(events: EventRecord[]): FestEvent[] {
  return events.map((event) => ({
    id: event.id, photoUrl: event.photoUrl ?? undefined, slug: event.slug, name: event.name, kind: event.category, club: event.club,
    line: event.summary, text: event.description, entry: event.entry ?? undefined,
    group: event.groupLabel ?? undefined, prize: event.prizeRupees ?? undefined,
    sessions: event.sessions.map((session) => ({
      id: session.id, day: session.dayIndex === 0 ? 1 : 2,
      from: clockTime(session.startMinute), to: clockTime(session.endMinute), venue: session.venue,
      isCancelled: session.isCancelled, sortOrder: session.sortOrder,
      startMinute: session.startMinute, endMinute: session.endMinute,
    })),
  }));
}
