import { canUseStaffSection, type StaffRole } from "@/lib/staff/access";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { categories } from "@/content/functions";
import { unstable_cache, revalidateTag } from "next/cache";
import { cache } from "react";
import { connection as requestConnection } from "next/server";
import { events as originalEvents, minutes } from "@/content/events";
import { ENV } from "@/app/api/(common)/config/env.config";
import { nextUpdatedAt, write, type DatabaseTransaction, type DatabaseValue } from "@/app/api/(common)/config/database.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { PUBLIC_FEED_TTL_MS, publicFeedCache } from "@/app/api/(common)/utils/feed-cache.utils";
import {
  announcementRecord, artistRecord, ensureEventStorage, eventRecord, hasEventSlug, readAnnouncements,
  readArtistPhoto, readArtists, readEventPhoto, readEvents, readNoticeEvents, readRow, writeRow,
} from "./festival.queries";
import {
  announcementSchema, artistSchema, eventSchema, photoUrl, sessionsSchema,
  type Announcement, type ArtistRecord, type EventRecord, type MapSession, type PublicArtist, type StaffArtist, type StaffWorkspace,
} from "@/lib/fest/model";

import type { AnnouncementInput, ArtistInput, EventInput, SessionInput, ShiftInput } from "./festival.types";

function staffArtist({ photoKey, ...artist }: ArtistRecord): StaffArtist {
  return { ...artist, hasPhoto: Boolean(photoKey) };
}

export async function workspace(role: StaffRole): Promise<StaffWorkspace> {
  const canSchedule = canUseStaffSection(role, "Schedule");
  const canPublish = canUseStaffSection(role, "Notices");
  const [events, artists, announcements, noticeEvents] = await Promise.all([
    canSchedule ? readEvents(true) : [],
    canUseStaffSection(role, "Artists") ? readArtists() : [],
    canPublish ? readAnnouncements() : [],
    canPublish && !canSchedule ? readNoticeEvents() : [],
  ]);
  return { events, artists: artists.map(staffArtist), announcements, noticeEvents };
}

export async function saveEvent(id: number | null, input: EventInput & { slug?: string }, photo: FestivalPhoto | null = null): Promise<EventRecord> {
  await ensureEventStorage();
  const { removePhoto, ...fields } = input;
  return write(async (connection) => {
    const existing = id === null ? null : eventRecord(await readRow(connection, "events", id));
    const patch = existing ? fields : null;
    if (patch && (patch.updatedAtMs !== undefined || patch.sessions !== undefined) && patch.updatedAtMs !== existing?.updatedAtMs) {
      throw new ApiError(409, "This event changed. Reload the workspace and review your edits.");
    }
    const event = eventSchema.parse(existing ? { ...existing, ...patch } : fields);
    if (categories.some((category) => category.slug === event.slug) || await hasEventSlug(connection, event.slug, id)) {
      throw new ApiError(422, "That event slug is already in use.");
    }
    return eventRecord(await writeRow(connection, "events", id, {
      ...photoFields(photo, removePhoto), slug: event.slug, name: event.name, category: event.category, club: event.club,
      summary: event.summary, description: event.description, entry: event.entry,
      group_label: event.groupLabel, prize_rupees: event.prizeRupees, is_archived: Number(event.isArchived),
      sessions_json: JSON.stringify(event.sessions), updated_at_ms: nextUpdatedAt(existing?.updatedAtMs),
    }));
  });
}

async function writeAnnouncement(connection: DatabaseTransaction, id: number | null, input: AnnouncementInput): Promise<Announcement> {
  const previous = id === null ? null : announcementRecord(await readRow(connection, "announcements", id));
  const announcement = announcementSchema.parse(previous ? { ...previous, ...input } : input);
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

export async function saveAnnouncement(id: number | null, input: AnnouncementInput): Promise<Announcement> {
  await ensureEventStorage();
  return write((connection) => writeAnnouncement(connection, id, input));
}

export async function saveSession(eventId: number, sessionId: string, input: SessionInput): Promise<{ event: EventRecord; announcement: Announcement | null }> {
  await ensureEventStorage();
  const { updatedAtMs, announcement, ...changes } = input;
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

export async function shiftSchedule({ sessions }: ShiftInput): Promise<{ events: EventRecord[] }> {
  await ensureEventStorage();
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

export async function saveArtist(id: number | null, input: ArtistInput, photo: FestivalPhoto | null): Promise<StaffArtist> {
  const { removePhoto, ...fields } = input;
  return write(async (connection) => {
    const previous = id === null ? null : artistRecord(await readRow(connection, "artist_reveals", id));
    const artist = artistSchema.parse(previous ? { ...previous, ...fields } : fields);
    return staffArtist(artistRecord(await writeRow(connection, "artist_reveals", id, {
      ...photoFields(photo, removePhoto), name: artist.name, role: artist.role, badge: artist.badge, reveal_at_ms: artist.revealAtMs,
      is_active: Number(artist.isActive), sort_order: artist.sortOrder,
      updated_at_ms: nextUpdatedAt(previous?.updatedAtMs),
    })));
  });
}

type FestivalPhoto = { key: string; bytes: Uint8Array<ArrayBuffer> };

function photoFields(photo: FestivalPhoto | null, removePhoto?: boolean): Record<string, DatabaseValue> {
  return photo ? { photo_key: photo.key, photo_webp: photo.bytes }
    : removePhoto ? { photo_key: null, photo_webp: null } : {};
}

export async function preparePhoto(file: File): Promise<FestivalPhoto> {
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000 });
    const metadata = await image.metadata();
    if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) throw new Error();
    const bytes = await image.rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    if (bytes.length > 512 * 1024) throw new Error();
    return { key: randomUUID(), bytes: Uint8Array.from(bytes) };
  } catch {
    throw new ApiError(422, "Choose a smaller JPEG, PNG, or WebP photo.");
  }
}

export async function getEventPhoto(id: number, version: string | null, staff: boolean): Promise<ArrayBuffer> {
  if (!staff && !version) throw ApiError.notFound("Photo unavailable.");
  const photo = await readEventPhoto(id, version, staff);
  if (!photo) throw ApiError.notFound("Photo unavailable.");
  return photo;
}

export async function getArtistPhoto(id: number, version: string | null, staff: boolean): Promise<ArrayBuffer> {
  if (!staff && !version) throw ApiError.notFound("Photo unavailable.");
  const photo = await readArtistPhoto(id, version, staff, Date.now());
  if (!photo) throw ApiError.notFound("Photo unavailable.");
  return photo;
}

export function getMapSchedule(events: EventRecord[]): MapSession[] {
  return events.flatMap(({ name, sessions }) => sessions
    .filter((session) => !session.isCancelled)
    .map((session) => ({ title: name, session })))
    .sort((first, second) => first.session.dayIndex - second.session.dayIndex
      || first.session.startMinute - second.session.startMinute || first.session.sortOrder - second.session.sortOrder
      || first.session.endMinute - second.session.endMinute)
    .map(({ title, session: { dayIndex, startMinute, venue } }) => ({ title, dayIndex, startMinute, venue }));
}

type ScheduleSnapshot = { events: EventRecord[]; expiresAt: number };
type PublishedFeed<Item> = { items: Item[]; now: number; expiresAt: number; boundaries: (number | null)[] };

const SEED_EVENTS: EventRecord[] = originalEvents.map((event, index) => ({
  id: -(index + 1), photoUrl: null, slug: event.slug, name: event.name, category: event.kind, club: event.club,
  summary: event.line, description: event.text, entry: event.entry ?? null, groupLabel: event.group ?? null,
  prizeRupees: event.prize ?? null, isArchived: false, createdAtMs: 0, updatedAtMs: 0,
  sessions: event.sessions.map((slot, order) => ({
    id: `${event.slug}-${order + 1}`, dayIndex: slot.day - 1, startMinute: minutes(slot.from),
    endMinute: minutes(slot.to), venue: slot.venue, isCancelled: false, sortOrder: order,
  })),
}));

const cachedSchedule = unstable_cache(async (): Promise<ScheduleSnapshot> => {
  const expiresAt = Date.now() + PUBLIC_FEED_TTL_MS;
  return { events: await readEvents(), expiresAt };
}, ["fest-schedule-snapshot"], { revalidate: 15, tags: ["fest-schedule"] });

export const scheduleSnapshot = cache(async (): Promise<ScheduleSnapshot | null> => {
  await requestConnection();
  if (!ENV.databaseUrl) return { events: SEED_EVENTS, expiresAt: Date.now() + PUBLIC_FEED_TTL_MS };
  try { return await cachedSchedule(); }
  catch (error) {
    console.error("Schedule read failed.", error instanceof Error ? error.name : "Unknown error");
    return null;
  }
});

export async function publicSchedule(): Promise<EventRecord[] | null> {
  return (await scheduleSnapshot())?.events ?? null;
}

function isRevealed(artist: ArtistRecord, now: number): boolean {
  return artist.isActive && (artist.revealAtMs === null || artist.revealAtMs <= now);
}

function isVisible(notice: Announcement, now: number): boolean {
  return notice.isActive && (notice.startsAtMs === null || notice.startsAtMs <= now)
    && (notice.expiresAtMs === null || notice.expiresAtMs > now);
}

const artistFeed = publicFeedCache(readArtists);
const announcementFeed = publicFeedCache(readAnnouncements);

export async function publicArtists(): Promise<PublishedFeed<PublicArtist>> {
  const { rows, expiresAt } = await artistFeed.read();
  const now = Date.now();
  return {
    items: rows.filter((artist) => isRevealed(artist, now)).map(({ id, name, role, badge, photoKey }) =>
      ({ id, name, role, badge, photoUrl: photoUrl({ id, photoKey }) })),
    now, expiresAt, boundaries: rows.filter((artist) => artist.isActive).map((artist) => artist.revealAtMs),
  };
}

export async function publicAnnouncements(): Promise<PublishedFeed<Announcement>> {
  const { rows, expiresAt } = await announcementFeed.read();
  const now = Date.now();
  return {
    items: rows.filter((notice) => isVisible(notice, now)),
    now, expiresAt,
    boundaries: rows.filter((notice) => notice.isActive).flatMap((notice) => [notice.startsAtMs, notice.expiresAtMs]),
  };
}

export function refreshPublicData(module: "schedule" | "artists" | "announcements"): void {
  if (module === "artists") artistFeed.clear();
  if (module === "announcements") announcementFeed.clear();
  if (module === "schedule") revalidateTag("fest-schedule", { expire: 0 });
}
