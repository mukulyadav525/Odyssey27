import type { Row } from "@libsql/client";
import {
  database, type DatabaseTransaction, type DatabaseValue,
} from "@/app/api/(common)/config/database.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import type { GuestAccount } from "../users/users.types";
import { OLD_PASS_TYPES } from "./passes.types";
import type {
  ApplicationInput, ApplicationRecord, ApplicationSummary, ListQuery, PassHistory, PassReport, PassSettings, PassStatus, PassType,
} from "./passes.types";

const SUMMARY_COLUMNS = "id, name, email, status, pass_type, version, created_at_ms, updated_at_ms";

let passTypeReady: Promise<void> | undefined;

async function hasPassType(): Promise<boolean> {
  const { rows } = await database().execute("SELECT 1 FROM pragma_table_info('users') WHERE name = 'pass_type'");
  return rows.length > 0;
}

/** Adds the pass_type column to a database made before passes had types. Checked once per server start. */
export function ensurePassType(): Promise<void> {
  return passTypeReady ??= (async (): Promise<void> => {
    if (await hasPassType()) return;
    try {
      await database().execute("ALTER TABLE users ADD COLUMN pass_type TEXT");
    } catch (error) {
      // Another server may have added it a moment earlier.
      if (!await hasPassType()) throw error;
    }
  })().catch((error: unknown): never => {
    passTypeReady = undefined;
    throw error;
  });
}

function readPassTypes(saved: unknown): PassType[] {
  if (typeof saved !== "string") return [];
  return [...OLD_PASS_TYPES[saved] ?? JSON.parse(saved) as PassType[]];
}

function mapSummary(row: Row): ApplicationSummary {
  return {
    id: Number(row.id), name: String(row.name), email: String(row.email), status: row.status as PassStatus,
    passes: readPassTypes(row.pass_type), version: Number(row.version), createdAt: Number(row.created_at_ms), updatedAt: Number(row.updated_at_ms),
  };
}

function mapRecord(row: Row | undefined): ApplicationRecord | null {
  return row ? { ...mapSummary(row), phone: String(row.phone), round: Number(row.round), code: row.qr_code === null ? null : String(row.qr_code) } : null;
}

export async function readSettings(connection: DatabaseTransaction): Promise<PassSettings> {
  const { rows: [row] } = await connection.execute("SELECT * FROM pass_config WHERE id = 1");
  if (!row) throw new ApiError(503, "Pass setup is incomplete.");
  return {
    capacity: Number(row.capacity), open: Boolean(row.registration_open), round: Number(row.round), version: Number(row.version),
    endsAt: row.ends_at_ms === null ? null : Number(row.ends_at_ms),
    dataUntil: row.data_until_ms === null ? null : Number(row.data_until_ms),
    retainedAt: row.retained_at_ms === null ? null : Number(row.retained_at_ms), aggregate: row.aggregate_json as string | null,
  };
}

export async function updateSettings(
  transaction: DatabaseTransaction, settings: Pick<PassSettings, "capacity" | "open" | "round" | "endsAt">,
): Promise<void> {
  await transaction.execute({
    sql: "UPDATE pass_config SET capacity = ?, registration_open = ?, round = ?, ends_at_ms = ?, version = version + 1 WHERE id = 1",
    args: [settings.capacity, Number(settings.open), settings.round, settings.endsAt],
  });
}

export async function clearPassData(transaction: DatabaseTransaction): Promise<void> {
  await transaction.batch([
    `UPDATE pass_config SET registration_open = 0, round = 1, retained_at_ms = NULL, aggregate_json = NULL,
      version = MAX(version, COALESCE((SELECT MAX(id) FROM users), 0)) + 1 WHERE id = 1`,
    "DELETE FROM pass_activity",
    "DELETE FROM user_auth WHERE kind = 'oauth' OR guest_id IN (SELECT id FROM users WHERE role = 'user')",
    "DELETE FROM users WHERE role = 'user'",
    `UPDATE users SET name = NULL, phone = NULL, pass_type = NULL, status = NULL, round = NULL, qr_code = NULL,
      created_at_ms = NULL, updated_at_ms = NULL, version = version + 1 WHERE status IS NOT NULL`,
  ]);
}

export async function advanceReviewVersion(transaction: DatabaseTransaction): Promise<void> {
  await transaction.execute("UPDATE pass_config SET version = version + 1 WHERE id = 1");
}

export async function countActive(connection: DatabaseTransaction): Promise<number> {
  const { rows: [row] } = await connection.execute("SELECT COUNT(*) AS total FROM users WHERE status = 'approved'");
  return Number(row.total);
}

export async function countPending(connection: DatabaseTransaction, round: number): Promise<number> {
  const { rows: [row] } = await connection.execute({
    sql: "SELECT COUNT(*) AS total FROM users WHERE status = 'pending' AND round = ?", args: [round],
  });
  return Number(row.total);
}

export async function readApplication(connection: DatabaseTransaction, id: number): Promise<ApplicationRecord | null> {
  const { rows: [row] } = await connection.execute({ sql: "SELECT * FROM users WHERE id = ? AND status IS NOT NULL", args: [id] });
  return mapRecord(row);
}

export async function readGuestApplication(
  connection: DatabaseTransaction, account: GuestAccount,
): Promise<ApplicationRecord | null> {
  const { rows: [row] } = await connection.execute({
    sql: "SELECT * FROM users WHERE id = ? AND email = ? AND status IS NOT NULL", args: [account.id, account.email],
  });
  return mapRecord(row);
}

export async function submitApplication(
  transaction: DatabaseTransaction, account: GuestAccount, input: ApplicationInput, round: number, now: number,
): Promise<void> {
  const { rowsAffected } = await transaction.execute({
    sql: `UPDATE users SET name = ?, phone = ?, pass_type = ?, status = 'pending', round = ?, created_at_ms = ?, updated_at_ms = ?
      WHERE id = ? AND email = ? AND status IS NULL`,
    args: [input.name, input.phone, JSON.stringify(input.passes), round, now, now, account.id, account.email],
  });
  if (rowsAffected !== 1) throw ApiError.conflict("You already have an application.");
}

export async function updateApplication(
  transaction: DatabaseTransaction, id: number, version: number,
  change: { status: PassStatus; name: string; code: string | null; round: number; now: number },
): Promise<void> {
  const { rowsAffected } = await transaction.execute({
    sql: `UPDATE users SET status = ?, name = ?, qr_code = ?, round = ?, updated_at_ms = ?, version = version + 1
      WHERE id = ? AND version = ?`,
    args: [change.status, change.name, change.code, change.round, change.now, id, version],
  });
  if (rowsAffected !== 1) throw ApiError.conflict("This application changed. Reload it and try again.");
}

export async function closePending(transaction: DatabaseTransaction, round: number, now: number): Promise<number> {
  await transaction.execute({
    sql: `INSERT INTO pass_activity (guest_id, action, actor, created_at_ms)
      SELECT id, 'close application', 'staff', ? FROM users WHERE status = 'pending' AND round = ?`,
    args: [now, round],
  });
  const result = await transaction.execute({
    sql: `UPDATE users SET status = 'declined', updated_at_ms = ?, version = version + 1
      WHERE status = 'pending' AND round = ?`,
    args: [now, round],
  });
  return result.rowsAffected;
}

export type PassAudit = {
  action: string;
  actor: "guest" | "staff";
  at: number;
  guestId?: number;
  details?: string;
};

export async function saveActivity(
  transaction: DatabaseTransaction, event: PassAudit,
  request: { scope: string; id: string; fingerprint: string; receipt: string },
): Promise<void> {
  await transaction.execute({
    sql: `INSERT INTO pass_activity
      (guest_id, action, actor, details, request_scope, request_id, fingerprint, receipt, created_at_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [event.guestId ?? null, event.action, event.actor, event.details ?? null,
      request.scope, request.id, request.fingerprint, request.receipt, event.at],
  });
}

export async function readHistory(connection: DatabaseTransaction, id?: number): Promise<PassHistory[]> {
  const { rows } = await connection.execute(id === undefined
    ? "SELECT action, actor, created_at_ms, guest_id FROM pass_activity WHERE action NOT IN ('verify', 'legacy receipt') ORDER BY id DESC LIMIT 25"
    : { sql: "SELECT action, actor, created_at_ms, guest_id FROM pass_activity WHERE guest_id = ? AND action NOT IN ('verify', 'legacy receipt') ORDER BY id DESC LIMIT 50", args: [id] });
  return rows.map((row) => ({ action: String(row.action), actor: row.actor as PassHistory["actor"], at: Number(row.created_at_ms),
    applicationId: row.guest_id === null ? null : Number(row.guest_id) }));
}

export async function findRequest(
  transaction: DatabaseTransaction, scope: string, requestId: string,
): Promise<{ fingerprint: string; receipt: string } | null> {
  const { rows: [row] } = await transaction.execute({
    sql: "SELECT fingerprint, receipt FROM pass_activity WHERE request_scope = ? AND request_id = ?", args: [scope, requestId],
  });
  return row ? { fingerprint: String(row.fingerprint), receipt: String(row.receipt) } : null;
}

export async function findPassByCode(
  transaction: DatabaseTransaction, code: string,
): Promise<Pick<ApplicationSummary, "id" | "email" | "name" | "status" | "passes"> | null> {
  const { rows: [row] } = await transaction.execute({
    sql: "SELECT id, email, name, status, pass_type FROM users WHERE qr_code = ?", args: [code],
  });
  return row ? { id: Number(row.id), email: String(row.email), name: String(row.name), status: row.status as PassStatus, passes: readPassTypes(row.pass_type) } : null;
}

export async function addVerification(
  transaction: DatabaseTransaction, requestId: string, fingerprint: string, applicationId: number | null,
  status: "valid" | "revoked" | "expired" | "unknown", now: number,
): Promise<void> {
  const { rows: [row] } = await transaction.execute({
    sql: `INSERT INTO pass_activity (request_id, fingerprint, guest_id, scan_result, created_at_ms, request_scope, action, actor)
      VALUES (?, ?, ?, ?, ?, 'scan', 'verify', 'staff')
      ON CONFLICT(request_scope, request_id) DO UPDATE SET request_id = excluded.request_id RETURNING fingerprint`,
    args: [requestId, fingerprint, applicationId, status, now],
  });
  if (row.fingerprint !== fingerprint) throw ApiError.conflict("Start a new pass check.");
}

function filterApplications(query: ListQuery): { clauses: string[]; args: DatabaseValue[] } {
  const clauses: string[] = [];
  const args: DatabaseValue[] = [];
  if (query.search) {
    clauses.push("instr(lower(a.name || ' ' || a.email), lower(?)) > 0");
    args.push(query.search);
  }
  if (query.domain) { clauses.push("a.email_domain = ?"); args.push(query.domain); }
  if (query.status) { clauses.push("a.status = ?"); args.push(query.status); }
  if (query.pass) {
    const { pass } = query;
    const old = Object.keys(OLD_PASS_TYPES).filter((saved) => OLD_PASS_TYPES[saved].includes(pass));
    clauses.push(`(instr(a.pass_type, ?) > 0 OR a.pass_type IN (${old.map(() => "?").join(", ") || "NULL"}))`);
    args.push(`"${pass}"`, ...old);
  }
  return { clauses, args };
}

function addDates(
  query: ListQuery, column: string, filter: { clauses: string[]; args: DatabaseValue[] },
): string {
  if (query.from) { filter.clauses.push(`${column} >= ?`); filter.args.push(Date.parse(query.from)); }
  if (query.through) {
    filter.clauses.push(`${column} < ?`);
    filter.args.push(Date.parse(query.through) + 86_400_000);
  }
  return filter.clauses.length ? `WHERE ${filter.clauses.join(" AND ")}` : "";
}

export async function listApplications(
  connection: DatabaseTransaction, query: ListQuery, limit: number,
): Promise<ApplicationSummary[]> {
  const filter = filterApplications(query);
  filter.clauses.push("a.status IS NOT NULL");
  if (query.before) { filter.clauses.push("a.id < ?"); filter.args.push(query.before); }
  const where = addDates(query, "a.created_at_ms", filter);
  const { rows } = await connection.execute({
    sql: `SELECT ${SUMMARY_COLUMNS} FROM users a ${where} ORDER BY a.id DESC LIMIT ?`,
    args: [...filter.args, limit],
  });
  return rows.map(mapSummary);
}

export async function collectReport(
  connection: DatabaseTransaction, query: ListQuery, settings: PassSettings,
): Promise<PassReport> {
  const archived: PassReport | null = settings.aggregate ? JSON.parse(settings.aggregate) : null;
  if (archived) return archived;
  const applicants = filterApplications(query);
  applicants.clauses.push("a.status IS NOT NULL");
  const applicantWhere = addDates(query, "a.created_at_ms", applicants);
  const { rows } = await connection.execute({
    sql: `SELECT status, COUNT(*) AS total FROM users a ${applicantWhere} GROUP BY status`, args: applicants.args,
  });
  const statuses: PassReport["statuses"] = { pending: 0, declined: 0, approved: 0, revoked: 0 };
  for (const row of rows) statuses[row.status as PassStatus] = Number(row.total);
  const audit = filterApplications(query);
  const auditWhere = addDates(query, "event.created_at_ms", audit);
  const { rows: [events] } = await connection.execute({
    sql: `SELECT COUNT(CASE WHEN event.action = 'approve' THEN 1 END) AS issued,
      COUNT(CASE WHEN event.action = 'revoke' THEN 1 END) AS revocations
      FROM pass_activity event JOIN users a ON a.id = event.guest_id ${auditWhere}`,
    args: audit.args,
  });
  const scans = filterApplications(query);
  scans.clauses.push("scan.action = 'verify'");
  const scanWhere = addDates(query, "scan.created_at_ms", scans);
  const { rows: [checks] } = await connection.execute({
    sql: `SELECT COUNT(*) AS total, COUNT(CASE WHEN scan.scan_result = 'valid' THEN 1 END) AS valid,
      COUNT(DISTINCT CASE WHEN scan.scan_result = 'valid' THEN scan.guest_id END) AS distinct_count
      FROM pass_activity scan LEFT JOIN users a ON a.id = scan.guest_id ${scanWhere}`,
    args: scans.args,
  });
  const active = await countActive(connection);
  return {
    statuses, issued: Number(events.issued), revocations: Number(events.revocations), active, remaining: settings.capacity - active,
    checks: Number(checks.total), validChecks: Number(checks.valid), distinctVerified: Number(checks.distinct_count),
  };
}
