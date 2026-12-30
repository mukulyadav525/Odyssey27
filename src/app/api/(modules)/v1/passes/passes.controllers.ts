import { canSignIn } from "../users/users.services";
import { getUserAccount } from "../users/users.controllers";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { jsonBody, privateJson } from "@/app/api/(common)/utils/http.utils";
import { parseRecordId } from "@/app/api/(common)/utils/request.utils";
import {
  applyForPass, changeApplication, changePassSettings, checkPass, getApplicationDetails, getGuestPass,
  getPassDashboard, getPassExport,
} from "./passes.services";
import { ensurePassType } from "./passes.queries";
import { APPLICATION_INPUT, LIST_QUERY, PASS_ACTION, PASS_LABELS, passTypeLabel, SCAN_INPUT, SETTINGS_ACTION } from "./passes.types";

function quoteCsv(value: string): string {
  const safe = /^[\s\uFEFF]*[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function handleGuestPasses(request: Request, path: string[]): Promise<Response | null> {
  if (path.length !== 1 || path[0] !== "passes") return null;
  const account = await getUserAccount();
  if (account) await ensurePassType();
  if (request.method === "GET") {
    return privateJson({ available: canSignIn(), account: account ? await getGuestPass(account) : null });
  }
  if (request.method === "POST") {
    if (!account) throw ApiError.unAuthorized("Sign in to apply for a pass.");
    const input = APPLICATION_INPUT.parse(await jsonBody(request, 4096));
    return privateJson(await applyForPass(account, input), 201);
  }
  return null;
}

export async function handleStaffPasses(request: Request, path: string[]): Promise<Response | null> {
  if (path[0] !== "passes") return null;
  await ensurePassType();
  const route = path.join("/");
  if (request.method === "GET" && (route === "passes" || route === "passes/export")) {
    const query = LIST_QUERY.parse(Object.fromEntries(new URL(request.url).searchParams));
    if (route === "passes") return privateJson(await getPassDashboard(query));
    const items = await getPassExport(query);
    const rows = items.map((item) => [
      item.name, item.email, passTypeLabel(item.pass), PASS_LABELS[item.status], new Date(item.createdAt).toISOString(), new Date(item.updatedAt).toISOString(),
    ].map(quoteCsv).join(","));
    return new Response(["Name,Email,Pass,Status,Applied at (UTC),Updated at (UTC)", ...rows].join("\r\n"), {
      headers: {
        "Cache-Control": "no-store", "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="odyssey-passes.csv"',
      },
    });
  }
  if (request.method === "POST" && route === "passes/verify") {
    return privateJson(await checkPass(SCAN_INPUT.parse(await jsonBody(request, 1024))));
  }
  if (request.method === "PATCH" && route === "passes/settings") {
    return privateJson(await changePassSettings(SETTINGS_ACTION.parse(await jsonBody(request, 2048))));
  }
  if (path.length === 3 && path[1] === "applications") {
    const id = parseRecordId(path[2]);
    if (request.method === "GET") return privateJson(await getApplicationDetails(id));
    if (request.method === "PATCH") {
      return privateJson(await changeApplication(id, PASS_ACTION.parse(await jsonBody(request, 4096))));
    }
  }
  throw ApiError.notFound("Pass route unavailable.");
}
