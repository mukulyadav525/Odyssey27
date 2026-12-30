import type { StaffAuditOutcome } from "@/app/api/(modules)/v1/users/users.types";
import type { DatabaseTransaction } from "./database.config";
import ApiError from "../utils/api-error.utils";
import type { StaffActor, StaffRequest } from "../middleware/staff-context";

export async function verifyStaffWrite(transaction: DatabaseTransaction, context: StaffRequest): Promise<void> {
  const { rows: [row] } = await transaction.execute({
    sql: `SELECT users.role FROM user_auth session JOIN users ON users.id = session.guest_id
      WHERE session.token_hash = ? AND session.kind = 'session' AND session.expires_at_ms > ? AND users.id = ?`,
    args: [context.actor.sessionHash, Date.now(), context.actor.id],
  });
  if (!row) throw ApiError.unAuthorized("Sign in again.");
  if (row.role !== context.actor.role) throw ApiError.forbidden("Your staff access changed. Reload the panel.");
}

export async function appendStaffAudit(
  transaction: DatabaseTransaction,
  context: { actor: Omit<StaffActor, "sessionHash">; method: string; target: string; detail?: string },
  outcome: StaffAuditOutcome, status: number | null,
): Promise<void> {
  const { id, email, role } = context.actor;
  await transaction.execute({
    sql: `INSERT INTO staff_audit (actor_id, actor_email, actor_role, method, target, outcome, http_status, detail, created_at_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [id, email, role, context.method, context.target, outcome, status, context.detail ?? null, Date.now()],
  });
}
