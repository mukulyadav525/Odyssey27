import { createClient, type Client, type Row, type InValue, type Transaction } from "@libsql/client";
import { unstable_cache, revalidateTag } from "next/cache";
import { cache } from "react";
import { connection as requestConnection } from "next/server";
import { events as originalEvents, minutes } from "@/content/events";
import { backend } from "./backend";
import { photoUrl, sessionsSchema, type EventRecord, type ArtistRecord, type Announcement } from "./model";

let client: Client | undefined;

export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export function database() {
  const url = process.env.TURSO_DATABASE_URL;
  if (!url) throw new ApiError(503, "Set TURSO_DATABASE_URL to connect the schedule.");
  return client ??= createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
}

type Connection = Client | Transaction;
type Table = "events" | "artist_reveals" | "announcements";
type Fields = Record<string, InValue>;
const artistColumns = "id, name, role, photo_key, badge, reveal_at_ms, is_active, sort_order, created_at_ms, updated_at_ms";
const columnsFor = (table: Table) => table === "artist_reveals" ? artistColumns : "*";

function saved(row: Row) {
  return { id: Number(row.id), createdAtMs: Number(row.created_at_ms), updatedAtMs: Number(row.updated_at_ms) };
}

export function eventRecord(row: Row): EventRecord {
  return {
    ...saved(row), slug: String(row.slug), name: String(row.name),
    category: row.category as EventRecord["category"], club: String(row.club),
    summary: String(row.summary), description: String(row.description), entry: row.entry as EventRecord["entry"],
    groupLabel: row.group_label as string | null, prizeRupees: row.prize_rupees === null ? null : Number(row.prize_rupees),
    isArchived: Boolean(row.is_archived), sessions: sessionsSchema.parse(JSON.parse(String(row.sessions_json))),
  };
}

export function artistRecord(row: Row): ArtistRecord {
  return {
    ...saved(row), name: String(row.name), role: String(row.role), photoKey: row.photo_key as string | null,
    badge: row.badge as string | null, revealAtMs: row.reveal_at_ms === null ? null : Number(row.reveal_at_ms),
    isActive: Boolean(row.is_active), sortOrder: Number(row.sort_order),
  };
}

export function announcementRecord(row: Row): Announcement {
  return {
    ...saved(row), title: String(row.title), message: String(row.message), severity: row.severity as Announcement["severity"],
    eventId: row.event_id === null ? null : Number(row.event_id),
    startsAtMs: row.starts_at_ms === null ? null : Number(row.starts_at_ms),
    expiresAtMs: row.expires_at_ms === null ? null : Number(row.expires_at_ms),
    isActive: Boolean(row.is_active), sortOrder: Number(row.sort_order),
  };
}

export async function readRow(connection: Connection, table: Table, id: number) {
  const { rows } = await connection.execute({ sql: `SELECT ${columnsFor(table)} FROM ${table} WHERE id = ?`, args: [id] });
  if (!rows[0]) throw new ApiError(404, "Record unavailable.");
  return rows[0];
}

export async function writeRow(connection: Connection, table: Table, id: number | null, fields: Fields) {
  const columns = Object.keys(fields);
  const values = Object.values(fields);
  const { rows } = await connection.execute(id === null ? {
    sql: `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")}) RETURNING ${columnsFor(table)}`,
    args: values,
  } : {
    sql: `UPDATE ${table} SET ${columns.map((column) => `${column} = ?`).join(", ")} WHERE id = ? RETURNING ${columnsFor(table)}`,
    args: [...values, id],
  });
  if (!rows[0]) throw new ApiError(404, "Record unavailable.");
  return rows[0];
}

export async function write<T>(operation: (connection: Transaction) => Promise<T>) {
  const transaction = await database().transaction("write");
  try {
    const result = await operation(transaction);
    await transaction.commit();
    return result;
  } finally {
    transaction.close();
  }
}

export const nextUpdatedAt = (previous = 0) => Math.max(Date.now(), previous + 1);

const seedEvents: EventRecord[] = originalEvents.map((event, index) => ({
  id: -(index + 1), slug: event.slug, name: event.name, category: event.kind, club: event.club,
  summary: event.line, description: event.text, entry: event.entry ?? null, groupLabel: event.group ?? null,
  prizeRupees: event.prize ?? null, isArchived: false, createdAtMs: 0, updatedAtMs: 0,
  sessions: event.sessions.map((slot, order) => ({
    id: `${event.slug}-${order + 1}`, dayIndex: slot.day - 1, startMinute: minutes(slot.from),
    endMinute: minutes(slot.to), venue: slot.venue, isCancelled: false, sortOrder: order,
  })),
}));

export async function readEvents(staff = false) {
  const { rows } = await database().execute(`SELECT * FROM events ${staff ? "" : "WHERE is_archived = 0"} ORDER BY id`);
  return rows.map(eventRecord);
}

const freshnessMs = 15_000;
const cachedSchedule = unstable_cache(async () => {
  const expiresAt = Date.now() + freshnessMs;
  return { events: await readEvents(), expiresAt };
}, ["fest-schedule-snapshot"], { revalidate: 15, tags: ["fest-schedule"] });

// The college server's pages are built ahead of time from the schedule the backend has at that moment.
// A failed read stops that build, so the server keeps the pages it already shows.
async function builtSchedule() {
  const response = await fetch(`${backend}/api/v1/schedule`, { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Schedule read failed: ${response.status}`);
  const { events } = await response.json() as { events: EventRecord[] };
  return { events, expiresAt: Infinity };
}

export const scheduleSnapshot = cache(async () => {
  if (backend) return builtSchedule();
  await requestConnection();
  if (!process.env.TURSO_DATABASE_URL) return { events: seedEvents, expiresAt: Date.now() + freshnessMs };
  try { return await cachedSchedule(); }
  catch (error) {
    console.error("Schedule read failed.", error instanceof Error ? error.name : "Unknown error");
    return null;
  }
});

export async function publicSchedule() {
  return (await scheduleSnapshot())?.events ?? null;
}

export async function readArtists() {
  const { rows } = await database().execute(`SELECT ${artistColumns} FROM artist_reveals ORDER BY sort_order, id`);
  return rows.map(artistRecord);
}

export async function readAnnouncements() {
  const { rows } = await database().execute("SELECT * FROM announcements ORDER BY CASE severity WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, sort_order, id DESC");
  return rows.map(announcementRecord);
}

export function isRevealed(artist: ArtistRecord, now = Date.now()) {
  return artist.isActive && (artist.revealAtMs === null || artist.revealAtMs <= now);
}

export function isVisible(notice: Announcement, now = Date.now()) {
  return notice.isActive && (notice.startsAtMs === null || notice.startsAtMs <= now)
    && (notice.expiresAtMs === null || notice.expiresAtMs > now);
}

export function publicFeedCache<Row>(read: () => Promise<Row[]>) {
  type Snapshot = { rows: Row[]; expiresAt: number };
  let current: Promise<Snapshot> | undefined;
  let expiresAt = 0;

  return {
    read() {
      if (current && Date.now() < expiresAt) return current;
      expiresAt = Infinity;
      const expires = Date.now() + freshnessMs;
      const pending = read().then((rows) => {
        if (current === pending) expiresAt = expires;
        return { rows, expiresAt: expires };
      }).catch((error: unknown) => {
        if (current === pending) current = undefined;
        throw error;
      });
      current = pending;
      return pending;
    },
    clear() { current = undefined; },
  };
}

const artistFeed = publicFeedCache(readArtists);
const announcementFeed = publicFeedCache(readAnnouncements);

export async function publicArtists() {
  const { rows, expiresAt } = await artistFeed.read();
  const now = Date.now();
  return {
    items: rows.filter((artist) => isRevealed(artist, now)).map(({ id, name, role, badge, photoKey }) =>
      ({ id, name, role, badge, photoUrl: photoUrl({ id, photoKey }) })),
    now, expiresAt, boundaries: rows.filter((artist) => artist.isActive).map((artist) => artist.revealAtMs),
  };
}

export async function publicAnnouncements() {
  const { rows, expiresAt } = await announcementFeed.read();
  const now = Date.now();
  return {
    items: rows.filter((notice) => isVisible(notice, now)),
    now, expiresAt,
    boundaries: rows.filter((notice) => notice.isActive).flatMap((notice) => [notice.startsAtMs, notice.expiresAtMs]),
  };
}

export function refreshPublicData(module: "schedule" | "artists" | "announcements") {
  if (module === "artists") artistFeed.clear();
  if (module === "announcements") announcementFeed.clear();
  if (module === "schedule") revalidateTag("fest-schedule", { expire: 0 });
}
