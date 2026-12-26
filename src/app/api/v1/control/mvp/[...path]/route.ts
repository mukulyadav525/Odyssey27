import { authenticate } from "@/lib/fest/auth";
import { ApiError, refreshPublicData } from "@/lib/fest/db";
import { apiError, jsonBody, privateJson } from "@/lib/fest/http";
import { newsletterRecipients } from "@/lib/fest/newsletter";
import { artistPhoto } from "@/lib/fest/photo";
import { saveAnnouncement, saveArtist, saveEvent, saveSession, shiftSchedule, workspace } from "@/lib/fest/staff";

import { isSubmissionModule, listSubmissions, saveSubmission } from "@/lib/fest/submissions";

type Context = { params: Promise<{ path: string[] }> };

function recordId(value: string | undefined) {
  const id = Number(value);
  if (!value || !/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) throw new ApiError(404, "Record unavailable.");
  return id;
}

async function handle(request: Request, context: Context) {
  try {
    const rejected = await authenticate(request);
    if (rejected) return rejected;
    const { path } = await context.params;
    const [module, record, action, session] = path;
    const { method } = request;
    if (method === "GET" && path.length === 1 && module === "newsletter") return privateJson(await newsletterRecipients());
    if (method === "GET" && path.join("/") === "workspace") return privateJson(await workspace());
    if (method === "GET" && module === "artists" && action === "photo" && path.length === 3) {
      return await artistPhoto(recordId(record), null, true);
    }

    const creating = method === "POST" && path.length === 1;
    const editing = method === "PATCH" && path.length === 2;
    if (isSubmissionModule(module)) {
      if (method === "GET" && path.length === 1) {
        return privateJson(await listSubmissions(module, new URL(request.url).searchParams));
      }
      if ((module === "found-items" && creating) || (module !== "feedback" && editing)) {
        return privateJson(await saveSubmission(module, creating ? null : recordId(record), await jsonBody(request)), creating ? 201 : 200);
      }
    }
    let result: unknown;
    let changed: "schedule" | "artists" | "announcements";
    if ((creating || editing) && module === "events") {
      result = await saveEvent(creating ? null : recordId(record), await jsonBody(request));
      changed = "schedule";
    } else if ((creating || editing) && module === "artists") {
      result = await saveArtist(creating ? null : recordId(record), request);
      changed = "artists";
    } else if ((creating || editing) && module === "announcements") {
      result = await saveAnnouncement(creating ? null : recordId(record), await jsonBody(request));
      changed = "announcements";
    } else if (method === "PATCH" && module === "events" && action === "sessions" && path.length === 4) {
      const saved = await saveSession(recordId(record), session, await jsonBody(request));
      if (saved.announcement) refreshPublicData("announcements");
      result = saved;
      changed = "schedule";
    } else if (method === "POST" && path.join("/") === "schedule/shift") {
      result = await shiftSchedule(await jsonBody(request));
      changed = "schedule";
    } else {
      throw new ApiError(404, "Route unavailable.");
    }

    const response = privateJson(result, creating ? 201 : 200);
    try { refreshPublicData(changed); }
    catch { response.headers.set("X-Cache-Refresh", "pending"); }
    return response;
  } catch (error) { return apiError(error); }
}

export { handle as GET, handle as POST, handle as PATCH };
