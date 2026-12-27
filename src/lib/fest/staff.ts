import type { InValue, Transaction } from "@libsql/client";
import { z } from "zod";
import { categories } from "@/content/functions";
import {
  ApiError, announcementRecord, artistRecord, eventRecord, nextUpdatedAt,
  readAnnouncements, readArtists, readEvents, readRow, write, writeRow,
} from "./db";
import { announcementSchema, artistSchema, eventSchema, sessionFields, sessionsSchema, shiftSchema, type ArtistRecord } from "./model";
import { artistForm } from "./photo";

const editEvent = eventSchema.omit({ slug: true }).partial().extend({
  updatedAtMs: z.number().int().nonnegative().optional(),
});
const editSession = sessionFields.partial().extend({
  updatedAtMs: z.number().int().nonnegative().optional(),
  announcement: announcementSchema.omit({ eventId: true }).optional(),
});

export function staffArtist({ photoKey, ...artist }: ArtistRecord) {
  return { ...artist, hasPhoto: Boolean(photoKey) };
}

export async function workspace() {
  const [events, artists, announcements] = await Promise.all([readEvents(true), readArtists(), readAnnouncements()]);
  return { events, artists: artists.map(staffArtist), announcements };
}

export async function saveEvent(id: number | null, input: unknown) {
  return write(async (connection) => {
    const existing = id === null ? null : eventRecord(await readRow(connection, "events", id));
    const patch = existing ? editEvent.parse(input) : null;
    if (patch && (patch.updatedAtMs !== undefined || patch.sessions !== undefined) && patch.updatedAtMs !== existing?.updatedAtMs) {
      throw new ApiError(409, "This event changed. Reload the workspace and review your edits.");
    }
    const event = eventSchema.parse(existing ? { ...existing, ...patch } : input);
    const slugInUse = await connection.execute({
      sql: "SELECT id FROM events WHERE slug = ? AND id != ?", args: [event.slug, id ?? 0],
    });
    if (categories.some((category) => category.slug === event.slug) || slugInUse.rows.length) {
      throw new ApiError(422, "That event slug is already in use.");
    }
    return eventRecord(await writeRow(connection, "events", id, {
      slug: event.slug, name: event.name, category: event.category, club: event.club,
      summary: event.summary, description: event.description, entry: event.entry,
      group_label: event.groupLabel, prize_rupees: event.prizeRupees, is_archived: Number(event.isArchived),
      sessions_json: JSON.stringify(event.sessions), updated_at_ms: nextUpdatedAt(existing?.updatedAtMs),
    }));
  });
}

async function writeAnnouncement(connection: Transaction, id: number | null, input: unknown) {
  const previous = id === null ? null : announcementRecord(await readRow(connection, "announcements", id));
  const announcement = announcementSchema.parse(previous ? { ...previous, ...announcementSchema.partial().parse(input) } : input);
  if (announcement.eventId !== null) await readRow(connection, "events", announcement.eventId);
  const now = nextUpdatedAt(previous?.updatedAtMs);
  if (announcement.expiresAtMs !== null && announcement.expiresAtMs <= (announcement.startsAtMs ?? previous?.createdAtMs ?? now)) {
    throw new ApiError(422, "Expiry must be after the start time.");
  }
  return announcementRecord(await writeRow(connection, "announcements", id, {
    ...(id === null ? { created_at_ms: now } : {}),
    title: announcement.title, message: announcement.message, severity: announcement.severity,
    event_id: announcement.eventId, starts_at_ms: announcement.startsAtMs, expires_at_ms: announcement.expiresAtMs,
    is_active: Number(announcement.isActive), sort_order: announcement.sortOrder, updated_at_ms: now,
  }));
}

export function saveAnnouncement(id: number | null, input: unknown) {
  return write((connection) => writeAnnouncement(connection, id, input));
}

export function saveSession(eventId: number, sessionId: string, input: unknown) {
  const { updatedAtMs, announcement, ...changes } = editSession.parse(input);
  return write(async (connection) => {
    const event = eventRecord(await readRow(connection, "events", eventId));
    if (updatedAtMs !== undefined && event.updatedAtMs !== updatedAtMs) {
      throw new ApiError(409, "This event changed. Reload the workspace and review your edits.");
    }
    if (!event.sessions.some((session) => session.id === sessionId)) throw new ApiError(404, "Session unavailable.");
    const sessions = sessionsSchema.parse(event.sessions.map((session) => session.id === sessionId ? { ...session, ...changes } : session));
    const saved = eventRecord(await writeRow(connection, "events", eventId, {
      sessions_json: JSON.stringify(sessions), updated_at_ms: nextUpdatedAt(event.updatedAtMs),
    }));
    const notice = announcement ? await writeAnnouncement(connection, null, { ...announcement, eventId }) : null;
    return { event: saved, announcement: notice };
  });
}

export function shiftSchedule(input: unknown) {
  const { sessions } = shiftSchema.parse(input);
  const groups = new Map<number, Map<string, (typeof sessions)[number]>>();
  for (const change of sessions) {
    const eventChanges = groups.get(change.eventId) ?? new Map();
    if (eventChanges.has(change.sessionId)) throw new ApiError(422, "A session can only be shifted once.");
    eventChanges.set(change.sessionId, change);
    groups.set(change.eventId, eventChanges);
  }
  return write(async (connection) => {
    const events = [];
    for (const [eventId, changes] of groups) {
      const event = eventRecord(await readRow(connection, "events", eventId));
      const matches = event.sessions.filter((session) => {
        const change = changes.get(session.id);
        return change && !event.isArchived && !session.isCancelled && change.dayIndex === session.dayIndex
          && change.currentStartMinute === session.startMinute && change.currentEndMinute === session.endMinute;
      });
      if (matches.length !== changes.size) throw new ApiError(409, "The schedule changed. Preview the shift again.");
      const shifted = sessionsSchema.parse(event.sessions.map((session) => {
        const change = changes.get(session.id);
        return change ? { ...session, startMinute: change.startMinute, endMinute: change.endMinute } : session;
      }));
      events.push(eventRecord(await writeRow(connection, "events", eventId, {
        sessions_json: JSON.stringify(shifted), updated_at_ms: nextUpdatedAt(event.updatedAtMs),
      })));
    }
    return { events };
  });
}

export async function saveArtist(id: number | null, request: Request) {
  const { raw, photo } = await artistForm(request);
  const { removePhoto } = z.object({ removePhoto: z.boolean().optional() }).parse(raw);
  return write(async (connection) => {
    const previous = id === null ? null : artistRecord(await readRow(connection, "artist_reveals", id));
    const artist = artistSchema.parse(previous ? { ...previous, ...artistSchema.partial().parse(raw) } : raw);
    const media: Record<string, InValue> = photo ? { photo_key: photo.key, photo_webp: photo.bytes }
      : removePhoto ? { photo_key: null, photo_webp: null } : {};
    return staffArtist(artistRecord(await writeRow(connection, "artist_reveals", id, {
      ...media, name: artist.name, role: artist.role, badge: artist.badge, reveal_at_ms: artist.revealAtMs,
      is_active: Number(artist.isActive), sort_order: artist.sortOrder,
      updated_at_ms: nextUpdatedAt(previous?.updatedAtMs),
    })));
  });
}
