import { database, type DatabaseTransaction, type DatabaseValue } from "@/app/api/(common)/config/database.config";
import type { UserRole } from "@/lib/staff/access";
import {
  STAFF_AUDIT_OUTCOME, STAFF_ROLE, USER_ACCOUNT,
  type StaffAuditEntry, type StaffAuditFilter, type StaffPageResult, type StaffUserFilter, type UserAccount,
} from "./users.types";

const PAGE_SIZE = 40;

export async function readUsers(filter: StaffUserFilter): Promise<StaffPageResult<UserAccount>> {
  const { rows } = await database().execute({
    sql: `SELECT id, email, role FROM users
      WHERE id < ? AND instr(lower(email), lower(?)) > 0 ORDER BY id DESC LIMIT ?`,
    args: [filter.before ?? Number.MAX_SAFE_INTEGER, filter.search ?? "", PAGE_SIZE + 1],
  });
  const items = rows.slice(0, PAGE_SIZE).map((row) => USER_ACCOUNT.parse(row));
  return { items, next: rows.length > PAGE_SIZE ? items.at(-1)?.id ?? null : null };
}

export async function updateUserRole(
  transaction: DatabaseTransaction, id: number, previousRole: UserRole, role: UserRole,
): Promise<UserAccount | null> {
  const { rows: [row] } = await transaction.execute({
    sql: "UPDATE users SET role = ? WHERE id = ? AND role = ? RETURNING id, email, role",
    args: [role, id, previousRole],
  });
  return row ? USER_ACCOUNT.parse(row) : null;
}

export async function readStaffAudit(filter: StaffAuditFilter): Promise<StaffPageResult<StaffAuditEntry>> {
  const conditions = ["id < ?"];
  const args: DatabaseValue[] = [filter.before ?? Number.MAX_SAFE_INTEGER];
  if (filter.search) {
    conditions.push("instr(lower(actor_email || ' ' || method || ' ' || target || ' ' || coalesce(detail, '')), lower(?)) > 0");
    args.push(filter.search);
  }
  if (filter.role) {
    conditions.push("actor_role = ?");
    args.push(filter.role);
  }
  const { rows } = await database().execute({
    sql: `SELECT * FROM staff_audit WHERE ${conditions.join(" AND ")} ORDER BY id DESC LIMIT ?`,
    args: [...args, PAGE_SIZE + 1],
  });
  const items = rows.slice(0, PAGE_SIZE).map((row): StaffAuditEntry => ({
    id: Number(row.id), email: String(row.actor_email), role: STAFF_ROLE.parse(row.actor_role),
    target: String(row.target), method: String(row.method), outcome: STAFF_AUDIT_OUTCOME.parse(row.outcome),
    status: row.http_status === null ? null : Number(row.http_status),
    detail: row.detail === null ? null : String(row.detail), at: Number(row.created_at_ms),
  }));
  return { items, next: rows.length > PAGE_SIZE ? items.at(-1)?.id ?? null : null };
}
