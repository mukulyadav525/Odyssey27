import { z } from "zod";

export const categories = ["Dance and drama", "Music", "Art", "Games", "Literature", "Food", "Finance"] as const;
export const severities = ["info", "important", "urgent"] as const;

const name = z.string().trim().min(1).max(200);
const text = z.string().trim().max(12000);
const id = z.number().int().positive().max(Number.MAX_SAFE_INTEGER);
const timestamp = z.number().int().nonnegative().max(8640000000000000);
const order = z.number().int().nonnegative().max(100000);
const day = z.number().int().min(0).max(1);
const start = z.number().int().min(0).max(1439);
const end = z.number().int().min(1).max(1440);

export const sessionFields = z.object({
  dayIndex: day, startMinute: start, endMinute: end, venue: name,
  isCancelled: z.boolean(), sortOrder: order,
});
const session = sessionFields.extend({ id: z.string().min(1).max(100) });
export const sessionsSchema = z.array(session).max(100).refine(
  (sessions) => sessions.every((slot) => slot.endMinute > slot.startMinute)
    && new Set(sessions.map((slot) => slot.id)).size === sessions.length,
  "Check session times and IDs.",
);
export const eventSchema = z.object({
  slug: z.string().max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name, category: z.enum(categories), club: name, summary: text, description: text,
  entry: z.enum(["open", "shortlisted"]).nullable(), groupLabel: name.nullable(),
  prizeRupees: z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER).nullable(),
  isArchived: z.boolean(), sessions: sessionsSchema,
});
export const artistSchema = z.object({
  name, role: name, badge: name.nullable(), revealAtMs: timestamp.nullable(),
  isActive: z.boolean(), sortOrder: order,
});
export const announcementSchema = z.object({
  title: name, message: text.min(1), severity: z.enum(severities), eventId: id.nullable(),
  startsAtMs: timestamp.nullable(), expiresAtMs: timestamp.nullable(),
  isActive: z.boolean(), sortOrder: order,
});
export const shiftSchema = z.object({
  sessions: z.array(z.object({
    eventId: id, sessionId: z.string().min(1).max(100), dayIndex: day,
    currentStartMinute: start, currentEndMinute: end, startMinute: start, endMinute: end,
  })).min(1).max(300),
});

export type SessionRecord = z.infer<typeof session>;
export type MapSession = Pick<SessionRecord, "dayIndex" | "startMinute" | "venue"> & { title: string };
type Saved = { id: number; createdAtMs: number; updatedAtMs: number };
export type EventRecord = Saved & z.infer<typeof eventSchema> & { photoUrl: string | null };
export type ArtistRecord = Saved & z.infer<typeof artistSchema> & { photoKey: string | null };
export type StaffArtist = Omit<ArtistRecord, "photoKey"> & { hasPhoto: boolean };
export type Announcement = Saved & z.infer<typeof announcementSchema>;
export type PublicArtist = Pick<ArtistRecord, "id" | "name" | "role" | "badge"> & { photoUrl: string | null };
export type Workspace = { events: EventRecord[]; artists: StaffArtist[]; announcements: Announcement[] };

export function eventPhotoUrl(id: number, photoKey: string | null): string | null {
  return photoKey ? `/api/v1/events/${id}/photo?v=${encodeURIComponent(photoKey)}` : null;
}

export function photoUrl(artist: Pick<ArtistRecord, "id" | "photoKey">) {
  if (!artist.photoKey) return null;
  const version = artist.photoKey.split("/").at(-1)?.replace(/\.webp$/, "");
  return `/api/v1/artists/${artist.id}/photo?v=${encodeURIComponent(version ?? "")}`;
}

export type NoticeEvent = Pick<EventRecord, "id" | "name" | "isArchived">;
export type StaffWorkspace = Workspace & { noticeEvents: NoticeEvent[] };
