import type { Client, InValue, Row, Transaction } from "@libsql/client";
import { database } from "@/app/api/(common)/config/database.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { sessionsSchema, type EventRecord, type ArtistRecord, type Announcement, type NoticeEvent } from "@/lib/fest/model";

type Connection = Client | Transaction;
type Table = "events" | "artist_reveals" | "announcements";
type Fields = Record<string, InValue>;
const ARTIST_COLUMNS = "id, name, role, photo_key, badge, reveal_at_ms, is_active, sort_order, created_at_ms, updated_at_ms";
const columnsFor = (table: Table): string => table === "artist_reveals" ? ARTIST_COLUMNS : "*";

function saved(row: Row): Pick<EventRecord, "id" | "createdAtMs" | "updatedAtMs"> {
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

export async function readRow(connection: Connection, table: Table, id: number): Promise<Row> {
  const { rows } = await connection.execute({ sql: `SELECT ${columnsFor(table)} FROM ${table} WHERE id = ?`, args: [id] });
  if (!rows[0]) throw new ApiError(404, "Record unavailable.");
  return rows[0];
}

export async function writeRow(connection: Connection, table: Table, id: number | null, fields: Fields): Promise<Row> {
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

export async function readEvents(staff: boolean = false): Promise<EventRecord[]> {
  const { rows } = await database().execute(`SELECT * FROM events ${staff ? "" : "WHERE is_archived = 0"} ORDER BY id`);
  return rows.map(eventRecord);
}

export async function readArtists(): Promise<ArtistRecord[]> {
  const { rows } = await database().execute(`SELECT ${ARTIST_COLUMNS} FROM artist_reveals ORDER BY sort_order, id`);
  return rows.map(artistRecord);
}

export async function readAnnouncements(): Promise<Announcement[]> {
  const { rows } = await database().execute("SELECT * FROM announcements ORDER BY CASE severity WHEN 'urgent' THEN 0 WHEN 'important' THEN 1 ELSE 2 END, sort_order, id DESC");
  return rows.map(announcementRecord);
}

export async function hasEventSlug(transaction: Transaction, slug: string, id: number | null): Promise<boolean> {
  const { rows } = await transaction.execute({
    sql: "SELECT id FROM events WHERE slug = ? AND id != ?", args: [slug, id ?? 0],
  });
  return rows.length > 0;
}

export async function readArtistPhoto(id: number, version: string | null, staff: boolean, now: number): Promise<ArrayBuffer | null> {
  const { rows } = await database().execute({
    sql: `SELECT photo_key, photo_webp
          FROM artist_reveals WHERE id = ? ${staff ? "" : "AND photo_key = ? AND is_active = 1 AND (reveal_at_ms IS NULL OR reveal_at_ms <= ?)"}`,
    args: staff ? [id] : [id, version, now],
  });
  const photo = rows[0];
  return photo?.photo_key && photo.photo_webp instanceof ArrayBuffer ? photo.photo_webp : null;
}


export async function readNoticeEvents(): Promise<NoticeEvent[]> {
  const { rows } = await database().execute("SELECT id, name, is_archived FROM events WHERE is_archived = 0 ORDER BY id");
  return rows.map((row) => ({ id: Number(row.id), name: String(row.name), isArchived: Boolean(row.is_archived) }));
}
