import { ENV } from "@/app/api/(common)/config/env.config";
import { passes } from "@/content/getting-here";
import { canSignIn } from "../users/users.services";
import { getUserAccount } from "../users/users.controllers";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { jsonBody, privateJson } from "@/app/api/(common)/utils/http.utils";
import { parseRecordId } from "@/app/api/(common)/utils/request.utils";
import {
  applyForPass, changeApplication, changePassSettings, checkPass, getApplicationDetails, getGuestPass,
  getPassCatalog, getPassDashboard, getPassExport,
} from "./passes.services";
import { ensurePassStorage } from "./passes.queries";
import { APPLICATION_INPUT, LIST_QUERY, PASS_ACTION, PASS_LABELS, passTypesLabel, SCAN_INPUT, SETTINGS_ACTION } from "./passes.types";

function quoteCsv(value: string): string {
  const safe = /^[\s\uFEFF]*[=+@-]/.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function handleGuestPasses(request: Request, path: string[]): Promise<Response | null> {
  if (request.method === "GET" && path.join("/") === "passes/catalog") {
    if (!ENV.databaseUrl) return Response.json(passes);
    await ensurePassStorage();
    return privateJson((await getPassCatalog()).filter(({ archived }) => !archived));
  }
  if (path.length !== 1 || path[0] !== "passes") return null;
  const account = await getUserAccount();
  if (request.method === "GET") {
    if (ENV.databaseUrl) await ensurePassStorage();
    const catalog = ENV.databaseUrl ? await getPassCatalog() : passes;
    return privateJson({ available: canSignIn(), catalog, account: account ? await getGuestPass(account) : null });
  }
  if (request.method === "POST") {
    if (!account) throw ApiError.unAuthorized("Sign in to apply for a pass.");
    const input = APPLICATION_INPUT.parse(await jsonBody(request, 4096));
    await ensurePassStorage();
    return privateJson(await applyForPass(account, input), 201);
  }
  return null;
}

export async function handleStaffPasses(request: Request, path: string[]): Promise<Response | null> {
  if (path[0] !== "passes") return null;
  await ensurePassStorage();
  const route = path.join("/");
  if (request.method === "GET" && (route === "passes" || route === "passes/export")) {
    const query = LIST_QUERY.parse(Object.fromEntries(new URL(request.url).searchParams));
    if (route === "passes") return privateJson(await getPassDashboard(query));
    const [items, catalog] = await Promise.all([getPassExport(query), getPassCatalog()]);
    const rows = items.map((item) => [
      item.name, item.email, passTypesLabel(item.passes, catalog), PASS_LABELS[item.status], new Date(item.createdAt).toISOString(), new Date(item.updatedAt).toISOString(),
    ].map(quoteCsv).join(","));
    return new Response(["Name,Email,Passes,Status,Applied at (UTC),Updated at (UTC)", ...rows].join("\r\n"), {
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
