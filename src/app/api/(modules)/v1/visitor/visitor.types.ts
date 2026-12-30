import { z } from "zod";
import { categories } from "@/content/functions";
import { foundKinds } from "@/content/help";
import { submissions, type FeedbackReport, type Submission, type SubmissionsModule, type VisitorForm } from "@/lib/fest/submission-model";

const text = (maximum: number): z.ZodString => z.string().trim().min(1, "Fill this in.").max(maximum);
const optionalText = (maximum: number): z.ZodDefault<z.ZodString> => z.string().trim().max(maximum).default("");
const integer = z.string().regex(/^\d+$/, "Enter a whole number.").transform(Number).pipe(z.number().int().positive());
const email = z.string().trim().max(254).email("Check the email address.");
const request = z.object({ requestId: z.uuid() });
const visitor = request.extend({ email });
const workUrl = z.httpUrl();
const rating = integer.pipe(z.number().max(5, "Pick a rating from 1 to 5."));
const optionalRating = z.preprocess((value) => value === "" || value === undefined ? null : value, rating.nullable());

export const FORM_SCHEMAS = {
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

export const FOUND_FIELDS = z.object({
  title: text(120), category: z.enum(foundKinds), description: text(500), location: text(120), verification: text(500),
  status: z.enum(submissions["found-items"].statuses).default("available"),
});

const filters = z.object({
  before: z.string().pipe(integer).optional(), status: z.string().max(24).optional(), since: z.iso.date().optional(), q: z.string().trim().max(120).optional(),
});


export function parseSubmissionFilters(module: SubmissionsModule, search: URLSearchParams): SubmissionFilters {
  const { before, status, since, q } = filters.parse(Object.fromEntries(search));
  if (status) z.enum(submissions[module].statuses).parse(status);
  return { before, status, sinceMs: since ? Date.parse(`${since}T00:00:00+05:30`) : undefined, q };
}

export function parseSubmissionPatch(module: EditableSubmission, input: unknown): SubmissionPatch {
  return z.object({
    updatedAtMs: z.number().int().nonnegative(),
    status: z.enum(submissions[module].statuses),
    foundItemId: z.number().int().positive().nullable().optional(),
  }).parse(input);
}

export type EditableSubmission = Exclude<SubmissionsModule, "feedback">;
export type SubmissionFilters = Omit<z.infer<typeof filters>, "since"> & { sinceMs?: number };
export type SubmissionPatch = { updatedAtMs: number; status: string; foundItemId?: number | null };
export type FoundItemInput = z.infer<typeof FOUND_FIELDS>;
export type VisitorInput = z.infer<(typeof FORM_SCHEMAS)[VisitorForm]>;
export type SubmissionPage = { items: Submission[]; next: number | null | undefined; report?: FeedbackReport };

export const NEWSLETTER_INPUT = z.object({
  email: z.string().trim().max(254).email("Check the email address.").transform((email) => email.toLowerCase()),
});

export type NewsletterRecipients = { recipients: string; count: number };
