import { ApiError, publicAnnouncements, publicArtists, scheduleSnapshot } from "@/lib/fest/db";
import { apiError, jsonBody, privateJson, publicJson } from "@/lib/fest/http";
import { artistPhoto } from "@/lib/fest/photo";

import { isSubmissionModule, publicFoundItems, submitVisitorForm } from "@/lib/fest/submissions";

type Context = { params: Promise<{ path: string[] }> };

const attempts = new Map<string, number>();
let windowEnds = 0;
let totalAttempts = 0;

function limitSubmission(request: Request) {
  const now = Date.now();
  if (now >= windowEnds) {
    attempts.clear();
    totalAttempts = 0;
    windowEnds = now + 60_000;
  }
  const address = request.headers.get("x-real-ip")?.slice(0, 64);
  const addressAttempts = address ? attempts.get(address) ?? 0 : 0;
  if (totalAttempts >= 600 || addressAttempts >= 120) {
    return privateJson({ message: "Too many submissions. Try again in one minute." }, 429, {
      "Retry-After": String(Math.ceil((windowEnds - now) / 1000)),
    });
  }
  totalAttempts += 1;
  if (address) attempts.set(address, addressAttempts + 1);
  return null;
}

export async function POST(request: Request, { params }: Context) {
  try {
    const { path: [module, ...rest] } = await params;
    if (rest.length || !isSubmissionModule(module) || module === "found-items") throw new ApiError(404, "Route unavailable.");
    if (request.headers.get("sec-fetch-site") === "cross-site") throw new ApiError(403, "Request origin is not allowed.");
    if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
      throw new ApiError(415, "Use JSON request data.");
    }
    const limited = limitSubmission(request);
    if (limited) return limited;
    await submitVisitorForm(module, await jsonBody(request, 16 * 1024));
    return privateJson({ success: true }, 201);
  } catch (error) { return apiError(error); }
}

export async function GET(request: Request, { params }: Context) {
  try {
    const { path } = await params;
    const [module, id, action] = path;
    if (path.length === 1 && module === "schedule") {
      const snapshot = await scheduleSnapshot();
      if (!snapshot) throw new ApiError(503, "Schedule unavailable.");
      const { events, expiresAt } = snapshot;
      if (new URL(request.url).searchParams.get("view") === "map") {
        const map = events.flatMap(({ name, sessions }) => sessions
          .filter((session) => !session.isCancelled)
          .map((session) => ({ title: name, session })))
          .sort((a, b) => a.session.dayIndex - b.session.dayIndex || a.session.startMinute - b.session.startMinute
            || a.session.sortOrder - b.session.sortOrder || a.session.endMinute - b.session.endMinute)
          .map(({ title, session: { dayIndex, startMinute, venue } }) => ({ title, dayIndex, startMinute, venue }));
        return publicJson(request, { map }, Date.now(), expiresAt);
      }
      return publicJson(request, { events }, Date.now(), expiresAt);
    }
    if (path.length === 1 && (module === "artists" || module === "announcements")) {
      if (!process.env.TURSO_DATABASE_URL) {
        const now = Date.now();
        return publicJson(request, { [module]: [] }, now, now + 15_000);
      }
      const { items, now, expiresAt, boundaries } = await (module === "artists" ? publicArtists() : publicAnnouncements());
      return publicJson(request, { [module]: items }, now, expiresAt, boundaries);
    }
    if (path.length === 1 && module === "found-items") {
      const { rows, expiresAt } = await publicFoundItems();
      return publicJson(request, { "found-items": rows }, Date.now(), expiresAt);
    }
    if (path.length === 3 && module === "artists" && action === "photo" && /^\d+$/.test(id) && Number.isSafeInteger(Number(id))) {
      return await artistPhoto(Number(id), new URL(request.url).searchParams.get("v"));
    }
    throw new ApiError(404, "Route unavailable.");
  } catch (error) { return apiError(error); }
}
