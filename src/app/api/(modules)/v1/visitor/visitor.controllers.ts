import { createRateLimit } from "@/app/api/(common)/middleware/request.middleware";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import type { ApiResponse } from "@/app/api/(common)/utils/api-response.utils";
import { jsonBody, privateJson, publicJson } from "@/app/api/(common)/utils/http.utils";
import { parseRecordId } from "@/app/api/(common)/utils/request.utils";
import { submissions, type SubmissionsModule } from "@/lib/fest/submission-model";
import {
  createFoundItem, getNewsletterRecipients, listSubmissions, publicFoundItems, saveSubmission,
  submitVisitorForm, subscribeToNewsletter, unsubscribeFromNewsletter,
} from "./visitor.services";
import { FORM_SCHEMAS, FOUND_FIELDS, NEWSLETTER_INPUT, parseSubmissionFilters, parseSubmissionPatch } from "./visitor.types";

const SUCCESS = { success: true } satisfies ApiResponse;

function isSubmissionModule(value: string): value is SubmissionsModule {
  return Object.hasOwn(submissions, value);
}

const LIMIT_MESSAGE = "Too many submissions. Try again in one minute.";
const LIMIT_SUBMISSION = createRateLimit(600, 120, LIMIT_MESSAGE);
const LIMIT_SIGNUP = createRateLimit(120, 15, LIMIT_MESSAGE);
const LIMIT_UNSUBSCRIBE = createRateLimit(120, 15, LIMIT_MESSAGE);

export async function postVisitorForm(request: Request, [module, ...rest]: string[]): Promise<Response | null> {
  const signup = module === "newsletter" && !rest.length;
  const unsubscribe = module === "newsletter" && rest.length === 1 && rest[0] === "unsubscribe";
  const visitorForm = !rest.length && isSubmissionModule(module) && module !== "found-items";
  if (!signup && !unsubscribe && !visitorForm) return null;
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    throw new ApiError(415, "Use JSON request data.");
  }
  const limited = (signup ? LIMIT_SIGNUP : unsubscribe ? LIMIT_UNSUBSCRIBE : LIMIT_SUBMISSION)(request);
  if (limited) return limited;
  if (signup || unsubscribe) {
    const { email } = NEWSLETTER_INPUT.parse(await jsonBody(request, 1024));
    if (unsubscribe) {
      await unsubscribeFromNewsletter(email);
      return privateJson(SUCCESS);
    }
    await subscribeToNewsletter(email);
    return privateJson(SUCCESS, 201);
  }
  if (visitorForm) await submitVisitorForm(module, FORM_SCHEMAS[module].parse(await jsonBody(request, 16 * 1024)));
  return privateJson(SUCCESS, 201);
}

export async function getFoundItems(request: Request, path: string[]): Promise<Response | null> {
  if (path.length !== 1 || path[0] !== "found-items") return null;
  const { rows, expiresAt } = await publicFoundItems();
  return publicJson(request, { "found-items": rows }, Date.now(), expiresAt);
}

export async function handleVisitorStaff(request: Request, path: string[]): Promise<Response | null> {
  const [module, record] = path;
  const { method } = request;
  if (method === "GET" && path.length === 1 && module === "newsletter") return privateJson(await getNewsletterRecipients());
  if (!isSubmissionModule(module)) return null;
  if (method === "GET" && path.length === 1) {
    const filters = parseSubmissionFilters(module, new URL(request.url).searchParams);
    return privateJson(await listSubmissions(module, filters));
  }
  if (method === "POST" && path.length === 1 && module === "found-items") {
    return privateJson(await createFoundItem(FOUND_FIELDS.parse(await jsonBody(request))), 201);
  }
  if (method !== "PATCH" || path.length !== 2 || module === "feedback") return null;
  const id = parseRecordId(record);
  const input = await jsonBody(request);
  const patch = parseSubmissionPatch(module, input);
  return privateJson(await saveSubmission(id, module === "found-items"
    ? { module, patch, draft: FOUND_FIELDS.parse(input) } : { module, patch }));
}
