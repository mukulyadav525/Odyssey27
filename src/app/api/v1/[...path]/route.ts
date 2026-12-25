import { ApiError, publicAnnouncements, publicArtists, scheduleSnapshot } from "@/lib/fest/db";
import { apiError, publicJson } from "@/lib/fest/http";
import { artistPhoto } from "@/lib/fest/photo";

export async function GET(request: Request, { params }: { params: Promise<{ path: string[] }> }) {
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
    if (path.length === 3 && module === "artists" && action === "photo" && /^\d+$/.test(id) && Number.isSafeInteger(Number(id))) {
      return await artistPhoto(Number(id), new URL(request.url).searchParams.get("v"));
    }
    throw new ApiError(404, "Route unavailable.");
  } catch (error) { return apiError(error); }
}
