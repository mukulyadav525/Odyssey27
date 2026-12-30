import type { InValue, Row, Transaction } from "@libsql/client";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { database } from "@/app/api/(common)/config/database.config";
import {
  feedbackMetrics, ratingValues, submissions, type FeedbackMetric, type FeedbackReport, type PublicFoundItem,
  type Submission, type SubmissionsModule, type VisitorForm,
} from "@/lib/fest/submission-model";
import type { EditableSubmission, FoundItemInput, SubmissionFilters, SubmissionPage, VisitorInput } from "./visitor.types";

const SUBMISSION_TABLES = {
  "accommodation-requests": "accommodation_requests",
  "ambassador-applications": "ambassador_applications",
  "press-requests": "press_requests",
  "lost-reports": "lost_reports",
  "found-items": "found_items",
  feedback: "feedback_entries",
} satisfies Record<SubmissionsModule, string>;

const PAGE_SIZE = 30;
const quote = (column: string): string => `"${column}"`;

export async function insertVisitorForm(
  transaction: Transaction, module: VisitorForm, { requestId, ...fields }: VisitorInput, now: number,
): Promise<void> {
  const columns = {
    ...fields, request_id: requestId, created_at_ms: now,
    ...(module === "feedback" ? { email: "" } : { updated_at_ms: now }),
  };
  await transaction.execute({
    sql: `INSERT INTO ${SUBMISSION_TABLES[module]} (${Object.keys(columns).map(quote).join(", ")})
      VALUES (${Object.keys(columns).map(() => "?").join(", ")}) ON CONFLICT(request_id) DO NOTHING`,
    args: Object.values(columns),
  });
}

function submissionRecord(module: SubmissionsModule, row: Row): Submission {
  return {
    id: Number(row.id),
    createdAtMs: Number(row.created_at_ms),
    updatedAtMs: row.updated_at_ms == null ? null : Number(row.updated_at_ms),
    status: row.status == null ? null : String(row.status),
    foundItemId: row.found_item_id == null ? null : Number(row.found_item_id),
    fields: Object.fromEntries(Object.keys(submissions[module].fields).map((field) => {
      const value = row[field];
      return [field, typeof value === "number" ? value : String(value ?? "")];
    })),
  };
}

const metrics = Object.keys(feedbackMetrics) as FeedbackMetric[];
const RATING_COUNTS = metrics.flatMap((metric) => ratingValues.map((score) =>
  `COUNT(CASE WHEN ${quote(metric)} = ${score} THEN 1 END) AS ${quote(`${metric}_${score}`)}`,
)).join(", ");

function feedbackReport(row: Row): FeedbackReport {
  return Object.fromEntries(metrics.map((metric) => [
    metric, ratingValues.map((score) => Number(row[`${metric}_${score}`])),
  ])) as FeedbackReport;
}

export async function readSubmissions(module: SubmissionsModule, { before, status, sinceMs, q }: SubmissionFilters): Promise<SubmissionPage> {
  const conditions: string[] = [];
  const args: InValue[] = [];
  if (status) {
    conditions.push("status = ?");
    args.push(status);
  }
  if (sinceMs !== undefined) { conditions.push("created_at_ms >= ?"); args.push(sinceMs); }
  if (q) {
    const keys = Object.keys(submissions[module].fields);
    conditions.push(`(CAST(id AS TEXT) = ? OR instr(lower(${keys.map((key) => `COALESCE(${quote(key)}, '')`).join(" || ' ' || ")}), lower(?)) > 0)`);
    args.push(q.replace(/^#/, ""), q);
  }
  const filter = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const cursor = before ? ` ${filter ? "AND" : "WHERE"} id < ?` : "";

  const columns = module === "feedback" ? ["id", "created_at_ms", ...Object.keys(submissions.feedback.fields)].map(quote).join(", ") : "*";
  const listQuery = {
    sql: `SELECT ${columns} FROM ${SUBMISSION_TABLES[module]} ${filter}${cursor} ORDER BY id DESC LIMIT ?`,
    args: [...args, ...(before ? [before] : []), PAGE_SIZE + 1],
  };
  const db = database();
  const [list, report] = module === "feedback" ? await db.batch([listQuery, {
    sql: `SELECT ${RATING_COUNTS} FROM feedback_entries ${filter}`,
    args,
  }], "read") : [await db.execute(listQuery)];
  const items = list.rows.slice(0, PAGE_SIZE).map((row) => submissionRecord(module, row));
  return {
    items, next: list.rows.length > PAGE_SIZE ? items.at(-1)?.id : null,
    ...(report && { report: feedbackReport(report.rows[0]) }),
  };
}

export async function readPublicFoundItems(): Promise<PublicFoundItem[]> {
  const { rows } = await database().execute(
    "SELECT id, title, category, description, location FROM found_items WHERE status = 'available' ORDER BY id DESC",
  );
  return rows.map((row) => ({
    id: Number(row.id), title: String(row.title), category: String(row.category),
    description: String(row.description), location: String(row.location),
  }));
}

export async function insertFoundItem(transaction: Transaction, input: FoundItemInput, now: number): Promise<Submission> {
  const { rows } = await transaction.execute({
    sql: "INSERT INTO found_items (title, category, description, location, verification, status, created_at_ms, updated_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *",
    args: [input.title, input.category, input.description, input.location, input.verification, input.status, now, now],
  });
  return submissionRecord("found-items", rows[0]);
}

export async function readSubmission(
  transaction: Transaction, module: EditableSubmission, id: number,
): Promise<Submission> {
  const { rows } = await transaction.execute({ sql: `SELECT * FROM ${SUBMISSION_TABLES[module]} WHERE id = ?`, args: [id] });
  if (!rows[0]) throw new ApiError(404, "Record unavailable.");
  return submissionRecord(module, rows[0]);
}

export async function hasFoundItem(transaction: Transaction, id: number): Promise<boolean> {
  const { rows } = await transaction.execute({ sql: "SELECT id FROM found_items WHERE id = ?", args: [id] });
  return rows.length > 0;
}

export async function updateSubmission(
  transaction: Transaction, module: EditableSubmission, id: number,
  changes: FoundItemInput | { status: string; foundItemId?: number | null }, updatedAtMs: number,
): Promise<Submission> {
  const fields = {
    status: changes.status,
    ...("title" in changes ? changes : {}),
    ...("foundItemId" in changes ? { found_item_id: changes.foundItemId ?? null } : {}),
    updated_at_ms: updatedAtMs,
  };
  const { rows } = await transaction.execute({
    sql: `UPDATE ${SUBMISSION_TABLES[module]} SET ${Object.keys(fields).map((field) => `${field} = ?`).join(", ")} WHERE id = ? RETURNING *`,
    args: [...Object.values(fields), id],
  });
  return submissionRecord(module, rows[0]);
}

export async function insertSubscriber(transaction: Transaction, email: string, createdAtMs: number): Promise<void> {
  await transaction.execute({
    sql: "INSERT INTO newsletter_subscribers (email, created_at_ms) VALUES (?, ?) ON CONFLICT(email) DO NOTHING",
    args: [email, createdAtMs],
  });
}

export async function deleteSubscriber(transaction: Transaction, email: string): Promise<void> {
  await transaction.execute({ sql: "DELETE FROM newsletter_subscribers WHERE email = ?", args: [email] });
}

export async function readSubscriberEmails(): Promise<string[]> {
  const { rows } = await database().execute("SELECT email FROM newsletter_subscribers ORDER BY email");
  return rows.map((row) => String(row.email));
}
