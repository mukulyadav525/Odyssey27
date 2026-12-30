import { jsonBody, privateJson } from "@/app/api/(common)/utils/http.utils";
import { parseRecordId } from "@/app/api/(common)/utils/request.utils";
import { readStaffAudit, readUsers } from "./users.staff.queries";
import { changeUserRole, clearStaffAudit } from "./users.staff.services";
import { CHANGE_ROLE, CLEAR_STAFF_AUDIT, STAFF_AUDIT_FILTER, STAFF_USER_FILTER } from "./users.types";

export async function handleStaffUsers(request: Request, path: string[]): Promise<Response | null> {
  if (path.length === 1 && request.method === "GET" && path[0] === "users") {
    const filter = STAFF_USER_FILTER.parse(Object.fromEntries(new URL(request.url).searchParams));
    return privateJson(await readUsers(filter));
  }
  if (path.length === 1 && request.method === "GET" && path[0] === "audit") {
    const filter = STAFF_AUDIT_FILTER.parse(Object.fromEntries(new URL(request.url).searchParams));
    return privateJson(await readStaffAudit(filter));
  }
  if (path.length === 1 && request.method === "PATCH" && path[0] === "audit") {
    CLEAR_STAFF_AUDIT.parse(await jsonBody(request, 1024));
    return privateJson(await clearStaffAudit());
  }
  if (path.length === 2 && request.method === "PATCH" && path[0] === "users") {
    const id = parseRecordId(path[1]);
    const change = CHANGE_ROLE.parse(await jsonBody(request, 1024));
    return privateJson(await changeUserRole(id, change));
  }
  return null;
}
