import type { Row } from "@libsql/client";
import {
  database, type DatabaseTransaction, type DatabaseValue,
} from "@/app/api/(common)/config/database.config";
import { passes } from "@/content/getting-here";
import { site } from "@/content/site";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import type { GuestAccount } from "../users/users.types";
import { OLD_PASS_TYPES } from "./passes.types";
import type {
  ApplicationInput, ApplicationRecord, ApplicationSummary, ListQuery, PassCategory, PassHistory, PassReport, PassSettings, PassStatus, PassType,
} from "./passes.types";

const SUMMARY_COLUMNS = "id, name, email, status, pass_type, version, created_at_ms, updated_at_ms";

let passStorageReady: Promise<void> | undefined;

async function hasColumn(table: "users" | "pass_activity" | "pass_categories", column: string): Promise<boolean> {
  const { rows } = await database().execute({
    sql: `SELECT 1 FROM pragma_table_info('${table}') WHERE name = ?`, args: [column],
  });
  return rows.length > 0;
}

async function ensureColumn(table: "users" | "pass_activity" | "pass_categories", column: string, type: string): Promise<void> {
  if (await hasColumn(table, column)) return;
  try {
    await database().execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
  } catch (error) {
    if (!await hasColumn(table, column)) throw error;
  }
}

export function ensurePassStorage(): Promise<void> {
  return passStorageReady ??= (async () => {
    await ensureColumn("users", "pass_type", "TEXT");
    await ensureColumn("pass_activity", "application_id", "INTEGER");
    await database().batch([
      `CREATE TABLE IF NOT EXISTS pass_applications (
        id INTEGER PRIMARY KEY AUTOINCREMENT, guest_id INTEGER NOT NULL REFERENCES users(id),
        name TEXT NOT NULL, email TEXT NOT NULL, email_domain TEXT NOT NULL, phone TEXT NOT NULL,
        status TEXT NOT NULL, pass_type TEXT, round INTEGER NOT NULL, qr_code TEXT UNIQUE,
        version INTEGER NOT NULL DEFAULT 1, created_at_ms INTEGER NOT NULL, updated_at_ms INTEGER NOT NULL
      )`,
      "CREATE INDEX IF NOT EXISTS pass_applications_guest ON pass_applications (guest_id, id)",
      "CREATE INDEX IF NOT EXISTS pass_applications_status ON pass_applications (status, round)",
      "CREATE INDEX IF NOT EXISTS pass_activity_application ON pass_activity (application_id, id)",
      `INSERT INTO pass_applications
        (id, guest_id, name, email, email_domain, phone, status, pass_type, round, qr_code, version, created_at_ms, updated_at_ms)
        SELECT id, id, name, email, email_domain, COALESCE(phone, ''), status, pass_type, round, qr_code, version, created_at_ms, updated_at_ms
        FROM users WHERE status IS NOT NULL ON CONFLICT(id) DO NOTHING`,
      `CREATE TABLE IF NOT EXISTS pass_categories (
        slug TEXT PRIMARY KEY, name TEXT NOT NULL, days TEXT NOT NULL, text TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0, registration_url TEXT
      )`,
    ], "write");
    await ensureColumn("pass_categories", "archived", "INTEGER NOT NULL DEFAULT 0");
    await ensureColumn("pass_categories", "registration_url", "TEXT");
  })().catch((error: unknown): never => {
    passStorageReady = undefined;
    throw error;
  });
}

export async function readPassCatalog(connection: DatabaseTransaction): Promise<PassCategory[]> {
  const { rows } = await connection.execute("SELECT slug, name, days, text, archived, registration_url FROM pass_categories ORDER BY rowid");
  const catalog = new Map<string, PassCategory>(passes.map((category) => [category.slug, { ...category, builtIn: true }]));
  for (const row of rows) {
    const slug = String(row.slug);
    const original = catalog.get(slug);
    catalog.set(slug, {
      slug, name: String(row.name), days: String(row.days), text: String(row.text),
      picture: original?.picture ?? "/img/new/pre-event.webp", builtIn: Boolean(original), archived: Boolean(row.archived),
      registrationUrl: typeof row.registration_url === "string" && row.registration_url ? row.registration_url : site.registration,
    });
  }
  return [...catalog.values()];
}

export async function savePassCategory(transaction: DatabaseTransaction, category: Pick<PassCategory, "slug" | "name" | "days" | "text" | "archived" | "registrationUrl">): Promise<void> {
  await transaction.execute({
    sql: `INSERT INTO pass_categories (slug, name, days, text, archived, registration_url) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(slug) DO UPDATE SET name = excluded.name, days = excluded.days, text = excluded.text, archived = excluded.archived, registration_url = excluded.registration_url`,
    args: [category.slug, category.name, category.days, category.text, Number(Boolean(category.archived)), category.registrationUrl],
  });
}

export async function deletePassCategory(transaction: DatabaseTransaction, category: PassCategory): Promise<void> {
  if (category.builtIn || !category.archived) throw ApiError.conflict("Archive a custom category before deleting it.");
  const { rows } = await transaction.execute({
    sql: "SELECT 1 FROM pass_applications WHERE instr(pass_type, ?) > 0 LIMIT 1",
    args: [`"${category.slug}"`],
  });
  if (rows.length) throw ApiError.conflict("This category has applications. Keep it archived to preserve their pass details.");
  await transaction.execute({ sql: "DELETE FROM pass_categories WHERE slug = ?", args: [category.slug] });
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

function mapRecord(row: Row): ApplicationRecord {
  return {
    ...mapSummary(row), guestId: Number(row.guest_id), phone: String(row.phone), round: Number(row.round),
    code: row.qr_code === null ? null : String(row.qr_code),
  };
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
    "DELETE FROM pass_applications",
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
  const { rows: [row] } = await connection.execute("SELECT COUNT(*) AS total FROM pass_applications WHERE status = 'approved'");
  return Number(row.total);
}

export async function countPending(connection: DatabaseTransaction, round: number): Promise<number> {
  const { rows: [row] } = await connection.execute({
    sql: "SELECT COUNT(*) AS total FROM pass_applications WHERE status = 'pending' AND round = ?", args: [round],
  });
  return Number(row.total);
}

export async function readApplication(connection: DatabaseTransaction, id: number): Promise<ApplicationRecord | null> {
  const { rows: [row] } = await connection.execute({ sql: "SELECT * FROM pass_applications WHERE id = ?", args: [id] });
  return row ? mapRecord(row) : null;
}

export async function readGuestApplications(
  connection: DatabaseTransaction, account: GuestAccount,
): Promise<ApplicationRecord[]> {
  const { rows } = await connection.execute({
    sql: "SELECT * FROM pass_applications WHERE guest_id = ? AND email = ? ORDER BY id DESC", args: [account.id, account.email],
  });
  return rows.map(mapRecord);
}

export async function submitApplication(
  transaction: DatabaseTransaction, account: GuestAccount, input: ApplicationInput, round: number, now: number,
): Promise<number> {
  const { rows: [row] } = await transaction.execute({
    sql: `INSERT INTO pass_applications
      (guest_id, email, email_domain, name, phone, pass_type, status, round, created_at_ms, updated_at_ms)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?) RETURNING id`,
    args: [account.id, account.email, account.email.split("@").at(-1) ?? "", input.name, input.phone, JSON.stringify(input.passes), round, now, now],
  });
  return Number(row.id);
}

export async function updateApplication(
  transaction: DatabaseTransaction, id: number, version: number,
  change: { status: PassStatus; name: string; code: string | null; round: number; now: number },
): Promise<void> {
  const { rowsAffected } = await transaction.execute({
    sql: `UPDATE pass_applications SET status = ?, name = ?, qr_code = ?, round = ?, updated_at_ms = ?, version = version + 1
      WHERE id = ? AND version = ?`,
    args: [change.status, change.name, change.code, change.round, change.now, id, version],
  });
  if (rowsAffected !== 1) throw ApiError.conflict("This application changed. Reload it and try again.");
}

export async function closePending(transaction: DatabaseTransaction, round: number, now: number): Promise<number> {
  await transaction.execute({
    sql: `INSERT INTO pass_activity (guest_id, application_id, action, actor, created_at_ms)
      SELECT guest_id, id, 'close application', 'staff', ? FROM pass_applications WHERE status = 'pending' AND round = ?`,
    args: [now, round],
  });
  const result = await transaction.execute({
    sql: `UPDATE pass_applications SET status = 'declined', updated_at_ms = ?, version = version + 1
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
  applicationId?: number;
  details?: string;
};

export async function saveActivity(
  transaction: DatabaseTransaction, event: PassAudit,
  request: { scope: string; id: string; fingerprint: string; receipt: string },
): Promise<void> {
  await transaction.execute({
    sql: `INSERT INTO pass_activity
      (guest_id, application_id, action, actor, details, request_scope, request_id, fingerprint, receipt, created_at_ms)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [event.guestId ?? null, event.applicationId ?? null, event.action, event.actor, event.details ?? null,
      request.scope, request.id, request.fingerprint, request.receipt, event.at],
  });
}

export async function readHistory(connection: DatabaseTransaction, id?: number): Promise<PassHistory[]> {
  const { rows } = await connection.execute(id === undefined
    ? "SELECT action, actor, created_at_ms, COALESCE(application_id, guest_id) AS application FROM pass_activity WHERE action NOT IN ('verify', 'legacy receipt') ORDER BY id DESC LIMIT 25"
    : { sql: "SELECT action, actor, created_at_ms, COALESCE(application_id, guest_id) AS application FROM pass_activity WHERE COALESCE(application_id, guest_id) = ? AND action NOT IN ('verify', 'legacy receipt') ORDER BY id DESC LIMIT 50", args: [id] });
  return rows.map((row) => ({ action: String(row.action), actor: row.actor as PassHistory["actor"], at: Number(row.created_at_ms),
    applicationId: row.application === null ? null : Number(row.application) }));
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
): Promise<Pick<ApplicationSummary, "id" | "email" | "name" | "status" | "passes"> & { guestId: number } | null> {
  const { rows: [row] } = await transaction.execute({
    sql: "SELECT id, guest_id, email, name, status, pass_type FROM pass_applications WHERE qr_code = ?", args: [code],
  });
  return row ? { id: Number(row.id), guestId: Number(row.guest_id), email: String(row.email), name: String(row.name), status: row.status as PassStatus, passes: readPassTypes(row.pass_type) } : null;
}

export async function addVerification(
  transaction: DatabaseTransaction, requestId: string, fingerprint: string, application: { id: number; guestId: number } | null,
  status: "valid" | "revoked" | "expired" | "unknown", now: number,
): Promise<void> {
  const { rows: [row] } = await transaction.execute({
    sql: `INSERT INTO pass_activity (request_id, fingerprint, guest_id, application_id, scan_result, created_at_ms, request_scope, action, actor)
      VALUES (?, ?, ?, ?, ?, ?, 'scan', 'verify', 'staff')
      ON CONFLICT(request_scope, request_id) DO UPDATE SET request_id = excluded.request_id RETURNING fingerprint`,
    args: [requestId, fingerprint, application?.guestId ?? null, application?.id ?? null, status, now],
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
    sql: `SELECT ${SUMMARY_COLUMNS} FROM pass_applications a ${where} ORDER BY a.id DESC LIMIT ?`,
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
    sql: `SELECT status, COUNT(*) AS total FROM pass_applications a ${applicantWhere} GROUP BY status`, args: applicants.args,
  });
  const statuses: PassReport["statuses"] = { pending: 0, declined: 0, approved: 0, revoked: 0 };
  for (const row of rows) statuses[row.status as PassStatus] = Number(row.total);
  const audit = filterApplications(query);
  const auditWhere = addDates(query, "event.created_at_ms", audit);
  const { rows: [events] } = await connection.execute({
    sql: `SELECT COUNT(CASE WHEN event.action = 'approve' THEN 1 END) AS issued,
      COUNT(CASE WHEN event.action = 'revoke' THEN 1 END) AS revocations
      FROM pass_activity event JOIN pass_applications a ON a.id = COALESCE(event.application_id, event.guest_id) ${auditWhere}`,
    args: audit.args,
  });
  const scans = filterApplications(query);
  scans.clauses.push("scan.action = 'verify'");
  const scanWhere = addDates(query, "scan.created_at_ms", scans);
  const { rows: [checks] } = await connection.execute({
    sql: `SELECT COUNT(*) AS total, COUNT(CASE WHEN scan.scan_result = 'valid' THEN 1 END) AS valid,
      COUNT(DISTINCT CASE WHEN scan.scan_result = 'valid' THEN COALESCE(scan.application_id, scan.guest_id) END) AS distinct_count
      FROM pass_activity scan LEFT JOIN pass_applications a ON a.id = COALESCE(scan.application_id, scan.guest_id) ${scanWhere}`,
    args: scans.args,
  });
  const active = await countActive(connection);
  return {
    statuses, issued: Number(events.issued), revocations: Number(events.revocations), active, remaining: settings.capacity - active,
    checks: Number(checks.total), validChecks: Number(checks.valid), distinctVerified: Number(checks.distinct_count),
  };
}
