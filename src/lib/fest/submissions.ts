import type { InValue, Row } from "@libsql/client";
import { z } from "zod";
import { categories } from "@/content/functions";
import { foundKinds } from "@/content/help";
import { ApiError, database, nextUpdatedAt, publicFeedCache, write } from "./db";
import {
  feedbackMetrics, ratingValues, submissions, type FeedbackMetric, type FeedbackReport,
  type PublicFoundItem, type Submission, type SubmissionsModule, type VisitorForm,
} from "./submission-model";

const tables = {
  "accommodation-requests": "accommodation_requests",
  "ambassador-applications": "ambassador_applications",
  "press-requests": "press_requests",
  "lost-reports": "lost_reports",
  "found-items": "found_items",
  feedback: "feedback_entries",
} satisfies Record<SubmissionsModule, string>;

export function isSubmissionModule(value: string): value is SubmissionsModule {
  return Object.hasOwn(tables, value);
}

const text = (maximum: number) => z.string().trim().min(1, "Fill this in.").max(maximum);
const optionalText = (maximum: number) => z.string().trim().max(maximum).default("");
const integer = z.string().regex(/^\d+$/, "Enter a whole number.").transform(Number).pipe(z.number().int().positive());
const email = z.string().trim().max(254).email("Check the email address.");
const request = z.object({ requestId: z.uuid() });
const visitor = request.extend({ email });
const workUrl = z.httpUrl();
const rating = integer.pipe(z.number().max(5, "Pick a rating from 1 to 5."));
const optionalRating = z.preprocess((value) => value === "" || value === undefined ? null : value, rating.nullable());

const formSchemas = {
  "accommodation-requests": visitor.extend({
    name: text(120), college: text(200),
    phone: z.string().trim().max(24).regex(/^[\d ()-]+$/).transform((value) => value.replace(/\D/g, ""))
      .pipe(z.string().length(10, "Use a 10-digit number.")),
    arriving: z.iso.date(), leaving: z.iso.date(), guests: integer,
  }).refine(({ arriving, leaving }) => leaving >= arriving, { path: ["leaving"], message: "Choose a date on or after arrival." }),
  "ambassador-applications": visitor.extend({
    name: text(120), college: text(200), course: text(120), instagram: text(120), societies: optionalText(300), why: text(2000),
  }),
  "press-requests": visitor.extend({
    name: text(120), publication: text(200),
    link: optionalText(2048).refine((value) => value === "" || workUrl.safeParse(value).success, "Enter a link that starts with https:// or http://."),
  }),
  "lost-reports": visitor.extend({ what: text(500), where: text(300) }),
  feedback: request.extend({
    rating,
    wayfinding_rating: optionalRating,
    organisation_rating: optionalRating,
    category: z.enum(["", ...categories.map(({ name }) => name)]).default(""),
    feedback: optionalText(3000),
  }),
};

const foundFields = z.object({
  title: text(120), category: z.enum(foundKinds), description: text(500), location: text(120), verification: text(500),
  status: z.enum(submissions["found-items"].statuses).default("available"),
});

const pageSize = 30;
const filters = z.object({
  before: z.string().pipe(integer).optional(), status: z.string().max(24).optional(), since: z.iso.date().optional(), q: z.string().trim().max(120).optional(),
});

const quote = (column: string) => `"${column}"`;

export async function submitVisitorForm(module: VisitorForm, input: unknown) {
  const { requestId, ...fields } = formSchemas[module].parse(input);
  const now = Date.now();
  const columns = {
    ...fields, request_id: requestId, created_at_ms: now,
    ...(module === "feedback" ? { email: "" } : { updated_at_ms: now }),
  };
  await database().execute({
    sql: `INSERT INTO ${tables[module]} (${Object.keys(columns).map(quote).join(", ")})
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
const ratingCounts = metrics.flatMap((metric) => ratingValues.map((score) =>
  `COUNT(CASE WHEN ${quote(metric)} = ${score} THEN 1 END) AS ${quote(`${metric}_${score}`)}`,
)).join(", ");

function feedbackReport(row: Row): FeedbackReport {
  return Object.fromEntries(metrics.map((metric) => [
    metric, ratingValues.map((score) => Number(row[`${metric}_${score}`])),
  ])) as FeedbackReport;
}

export async function listSubmissions(module: SubmissionsModule, search: URLSearchParams) {
  const { before, status, since, q } = filters.parse(Object.fromEntries(search));
  const conditions: string[] = [];
  const args: InValue[] = [];
  const sinceMs = since ? Date.parse(`${since}T00:00:00+05:30`) : undefined;
  if (status) {
    z.enum(submissions[module].statuses).parse(status);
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
    sql: `SELECT ${columns} FROM ${tables[module]} ${filter}${cursor} ORDER BY id DESC LIMIT ?`,
    args: [...args, ...(before ? [before] : []), pageSize + 1],
  };
  const db = database();
  const [list, report] = module === "feedback" ? await db.batch([listQuery, {
    sql: `SELECT ${ratingCounts} FROM feedback_entries ${filter}`,
    args,
  }], "read") : [await db.execute(listQuery)];
  const items = list.rows.slice(0, pageSize).map((row) => submissionRecord(module, row));
  return {
    items, next: list.rows.length > pageSize ? items.at(-1)?.id : null,
    ...(report && { report: feedbackReport(report.rows[0]) }),
  };
}

const publicFoundFeed = publicFeedCache(async (): Promise<PublicFoundItem[]> => {
  if (!process.env.TURSO_DATABASE_URL) return [];
  const { rows } = await database().execute(
    "SELECT id, title, category, description, location FROM found_items WHERE status = 'available' ORDER BY id DESC",
  );
  return rows.map((row) => ({
    id: Number(row.id), title: String(row.title), category: String(row.category),
    description: String(row.description), location: String(row.location),
  }));
});

export const publicFoundItems = publicFoundFeed.read;

export async function saveSubmission(module: Exclude<SubmissionsModule, "feedback">, id: number | null, input: unknown) {
  const draft = module === "found-items" ? foundFields.parse(input) : null;
  const patch = id === null ? null : z.object({
    updatedAtMs: z.number().int().nonnegative(),
    status: z.enum(submissions[module].statuses),
    foundItemId: z.number().int().positive().nullable().optional(),
  }).parse(input);

  const saved = await write(async (connection) => {
    const table = tables[module];
    if (id === null && draft) {
      const now = Date.now();
      const { rows } = await connection.execute({
        sql: "INSERT INTO found_items (title, category, description, location, verification, status, created_at_ms, updated_at_ms) VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING *",
        args: [draft.title, draft.category, draft.description, draft.location, draft.verification, draft.status, now, now],
      });
      return submissionRecord(module, rows[0]);
    }
    if (id === null || !patch) throw new ApiError(404, "Record unavailable.");
    const { rows: existing } = await connection.execute({ sql: `SELECT * FROM ${table} WHERE id = ?`, args: [id] });
    if (!existing[0]) throw new ApiError(404, "Record unavailable.");
    const previous = submissionRecord(module, existing[0]);
    if (previous.updatedAtMs !== patch.updatedAtMs) throw new ApiError(409, "This record changed. Reload and review it.");
    const fields: Record<string, InValue> = { ...(draft ?? { status: patch.status }), updated_at_ms: nextUpdatedAt(patch.updatedAtMs) };
    if (module === "lost-reports") {
      const foundItemId = patch.foundItemId === undefined ? previous.foundItemId : patch.foundItemId;
      if (patch.status === "matched" && foundItemId === null) throw new ApiError(422, "Enter a found item number to mark this report as matched.");
      if (foundItemId !== null) {
        const { rows } = await connection.execute({ sql: "SELECT id FROM found_items WHERE id = ?", args: [foundItemId] });
        if (!rows.length) throw new ApiError(422, "Found item number does not exist.");
      }
      fields.found_item_id = foundItemId;
    }
    const { rows } = await connection.execute({
      sql: `UPDATE ${table} SET ${Object.keys(fields).map((field) => `${field} = ?`).join(", ")} WHERE id = ? RETURNING *`,
      args: [...Object.values(fields), id],
    });
    return submissionRecord(module, rows[0]);
  });

  if (module === "found-items") publicFoundFeed.clear();
  return saved;
}
