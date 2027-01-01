import { getStaffRequest } from "@/app/api/(common)/middleware/staff-context";
import { z } from "zod";
import { ENV } from "@/app/api/(common)/config/env.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { PUBLIC_FEED_TTL_MS } from "@/app/api/(common)/utils/feed-cache.utils";
import { boundedBody, jsonBody, privateJson, publicJson } from "@/app/api/(common)/utils/http.utils";
import { parseRecordId } from "@/app/api/(common)/utils/request.utils";
import { announcementSchema, shiftSchema } from "@/lib/fest/model";
import {
  getArtistPhoto, getEventPhoto, getMapSchedule, preparePhoto, publicAnnouncements, publicArtists, refreshPublicData,
  saveAnnouncement, saveArtist, saveEvent, saveSession, scheduleSnapshot, shiftSchedule, workspace,
} from "./festival.services";
import { ANNOUNCEMENT_PATCH_SCHEMA, ARTIST_FORM_SCHEMA, ARTIST_PATCH_SCHEMA, EVENT_FORM_SCHEMA, EVENT_PATCH_SCHEMA, SESSION_PATCH_SCHEMA } from "./festival.types";

type Feed = Parameters<typeof refreshPublicData>[0];
const SCHEDULE_QUERY = z.object({ view: z.string().optional() });
const PHOTO_QUERY = z.object({ v: z.string().optional() });
const SESSION_ID = z.string().min(1).max(100);

async function readPhotoForm(request: Request, field: "artist" | "event"): Promise<{ fields: unknown; file: File | null }> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data;")) throw new ApiError(422, "Use the photo upload form.");
  const body = await boundedBody(request, 5 * 1024 * 1024);
  const form = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
  const fields = form.get(field);
  if (typeof fields !== "string") throw new ApiError(422, "Details are required.");
  const raw: unknown = JSON.parse(fields);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ApiError(422, "Invalid details.");
  const file = form.get("photo");
  if (file !== null && (!(file instanceof File) || !file.size)) throw new ApiError(422, "Choose a JPEG, PNG, or WebP photo.");
  return { fields: raw, file };
}

async function sendPhoto(module: "artists" | "events", id: number, version: string | null, staff: boolean = false): Promise<Response> {
  const photo = await (module === "artists" ? getArtistPhoto : getEventPhoto)(id, version, staff);
  return new Response(photo, {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": staff ? "no-store" : module === "events" ? "public, max-age=15, s-maxage=15, must-revalidate" : "public, max-age=31536000, s-maxage=15",
      ...(staff ? {} : { ETag: `"${version}"` }),
    },
  });
}

function sendUpdate(data: unknown, status: number, feed: Feed): Response {
  const response = privateJson(data, status);
  try {
    refreshPublicData(feed);
  } catch {
    response.headers.set("X-Cache-Refresh", "pending");
  }
  return response;
}

export async function getPublicFestival(request: Request, path: string[]): Promise<Response | null> {
  const [module, id, action] = path;
  if (path.length === 1 && module === "schedule") {
    const { view } = SCHEDULE_QUERY.parse({ view: new URL(request.url).searchParams.get("view") ?? undefined });
    const snapshot = await scheduleSnapshot();
    if (!snapshot) throw new ApiError(503, "Schedule unavailable.");
    const { events, expiresAt } = snapshot;
    const data = view === "map" ? { map: getMapSchedule(events) } : { events };
    return publicJson(request, data, Date.now(), expiresAt);
  }
  if (path.length === 1 && (module === "artists" || module === "announcements")) {
    if (!ENV.databaseUrl) {
      const now = Date.now();
      return publicJson(request, { [module]: [] }, now, now + PUBLIC_FEED_TTL_MS);
    }
    const { items, now, expiresAt, boundaries } = await (module === "artists" ? publicArtists() : publicAnnouncements());
    return publicJson(request, { [module]: items }, now, expiresAt, boundaries);
  }
  if (path.length === 3 && (module === "artists" || module === "events") && action === "photo") {
    const { v } = PHOTO_QUERY.parse({ v: new URL(request.url).searchParams.get("v") ?? undefined });
    return sendPhoto(module, parseRecordId(id, 0), v ?? null);
  }
  return null;
}

export async function handleFestivalStaff(request: Request, path: string[]): Promise<Response | null> {
  const [module, record, action, session] = path;
  const { method } = request;
  if (method === "GET" && path.length === 1 && module === "workspace") {
    const role = getStaffRequest()?.actor.role;
    if (!role) throw ApiError.forbidden("Staff access is required.");
    return privateJson(await workspace(role));
  }
  if (method === "GET" && path.length === 3 && (module === "artists" || module === "events") && action === "photo") {
    return sendPhoto(module, parseRecordId(record), null, true);
  }
  if (method === "PATCH" && path.length === 4 && module === "events" && action === "sessions") {
    const id = parseRecordId(record);
    const sessionId = SESSION_ID.parse(session);
    const input = SESSION_PATCH_SCHEMA.parse(await jsonBody(request));
    const saved = await saveSession(id, sessionId, input);
    if (saved.announcement) refreshPublicData("announcements");
    return sendUpdate(saved, 200, "schedule");
  }
  if (method === "POST" && path.length === 2 && module === "schedule" && record === "shift") {
    const input = shiftSchema.parse(await jsonBody(request));
    return sendUpdate(await shiftSchedule(input), 200, "schedule");
  }

  const creating = method === "POST" && path.length === 1;
  const editing = method === "PATCH" && path.length === 2;
  if ((!creating && !editing) || !["events", "artists", "announcements"].includes(module)) return null;
  const id = creating ? null : parseRecordId(record);
  const status = creating ? 201 : 200;
  if (module === "events") {
    const { fields, file } = request.headers.get("content-type")?.startsWith("multipart/form-data;")
      ? await readPhotoForm(request, "event") : { fields: await jsonBody(request), file: null };
    const input = (creating ? EVENT_FORM_SCHEMA : EVENT_PATCH_SCHEMA).parse(fields);
    const photo = file ? await preparePhoto(file) : null;
    return sendUpdate(await saveEvent(id, input, photo), status, "schedule");
  }
  if (module === "artists") {
    const { fields, file } = await readPhotoForm(request, "artist");
    const input = (creating ? ARTIST_FORM_SCHEMA : ARTIST_PATCH_SCHEMA).parse(fields);
    const photo = file ? await preparePhoto(file) : null;
    return sendUpdate(await saveArtist(id, input, photo), status, "artists");
  }
  const input = (creating ? announcementSchema : ANNOUNCEMENT_PATCH_SCHEMA).parse(await jsonBody(request));
  return sendUpdate(await saveAnnouncement(id, input), status, "announcements");
}
