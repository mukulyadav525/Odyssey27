import { getUserSession } from "@/app/api/(modules)/v1/users/users.controllers";
import { canUseStaffResource, isStaffRole } from "@/lib/staff/access";
import { write } from "../config/database.config";
import { appendStaffAudit } from "../config/staff-audit.queries";
import ApiError from "../utils/api-error.utils";
import { apiError } from "../utils/http.utils";
import { withStaffContext, type StaffRequest } from "./staff-context";

export async function authorizeStaffRequest(
  request: Request, path: string[], dispatch: () => Promise<Response>,
): Promise<Response> {
  const session = await getUserSession();
  if (!session) throw ApiError.unAuthorized("Sign in with Google to continue.");
  const { role, id, email } = session.account;
  if (!isStaffRole(role)) throw ApiError.forbidden("Staff access is required.");
  const context: StaffRequest = {
    actor: { id, email, role, sessionHash: session.hash },
    method: request.method,
    target: path.map((segment) => /^[a-z\d-]{1,100}$/i.test(segment) ? segment : "[value]").join("/"),
    committed: false,
  };

  let response: Response;
  try {
    if (!canUseStaffResource(role, path[0])) throw ApiError.forbidden("Your role cannot access this section.");
    response = await withStaffContext(context, dispatch);
  } catch (error) {
    response = apiError(error);
  }
  if (!context.committed) {
    const outcome = response.ok ? "completed" : response.status === 401 || response.status === 403 ? "denied" : "failed";
    await write((transaction) => appendStaffAudit(transaction, context, outcome, response.status));
  }
  response.headers.set("X-Staff-Role", role);
  return response;
}
