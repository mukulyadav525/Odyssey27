import { ENV } from "@/app/api/(common)/config/env.config";
import { nextUpdatedAt, write } from "@/app/api/(common)/config/database.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { publicFeedCache } from "@/app/api/(common)/utils/feed-cache.utils";
import {
  deleteSubscriber, hasFoundItem, insertFoundItem, insertSubscriber, insertVisitorForm, readPublicFoundItems,
  readSubscriberEmails, readSubmission, readSubmissions, updateSubmission,
} from "./visitor.queries";
import type { PublicFoundItem, Submission, SubmissionsModule, VisitorForm } from "@/lib/fest/submission-model";
import type { EditableSubmission, FoundItemInput, NewsletterRecipients, SubmissionFilters, SubmissionPage, SubmissionPatch, VisitorInput } from "./visitor.types";

const publicFoundFeed = publicFeedCache((): Promise<PublicFoundItem[]> =>
  ENV.databaseUrl ? readPublicFoundItems() : Promise.resolve([]));

export const publicFoundItems = publicFoundFeed.read;

export function submitVisitorForm(module: VisitorForm, input: VisitorInput): Promise<void> {
  return write((transaction) => insertVisitorForm(transaction, module, input, Date.now()));
}

export function listSubmissions(module: SubmissionsModule, filters: SubmissionFilters): Promise<SubmissionPage> {
  return readSubmissions(module, filters);
}

export async function createFoundItem(input: FoundItemInput): Promise<Submission> {
  const saved = await write((transaction) => insertFoundItem(transaction, input, Date.now()));
  publicFoundFeed.clear();
  return saved;
}

type SubmissionChange = { module: "found-items"; draft: FoundItemInput; patch: SubmissionPatch }
  | { module: Exclude<EditableSubmission, "found-items">; patch: SubmissionPatch };

export async function saveSubmission(id: number, change: SubmissionChange): Promise<Submission> {
  const { module, patch } = change;
  const saved = await write(async (transaction): Promise<Submission> => {
    const previous = await readSubmission(transaction, module, id);
    if (previous.updatedAtMs !== patch.updatedAtMs) throw new ApiError(409, "This record changed. Reload and review it.");
    const updatedAtMs = nextUpdatedAt(patch.updatedAtMs);
    if (module === "found-items") return updateSubmission(transaction, module, id, change.draft, updatedAtMs);
    if (module !== "lost-reports") return updateSubmission(transaction, module, id, { status: patch.status }, updatedAtMs);

    const foundItemId = patch.foundItemId === undefined ? previous.foundItemId : patch.foundItemId;
    if (patch.status === "matched" && foundItemId === null) throw new ApiError(422, "Enter a found item number to mark this report as matched.");
    if (foundItemId !== null && !(await hasFoundItem(transaction, foundItemId))) {
      throw new ApiError(422, "Found item number does not exist.");
    }
    return updateSubmission(transaction, module, id, { status: patch.status, foundItemId }, updatedAtMs);
  });

  if (module === "found-items") publicFoundFeed.clear();
  return saved;
}

export function subscribeToNewsletter(email: string): Promise<void> {
  return write((transaction) => insertSubscriber(transaction, email, Date.now()));
}

export function unsubscribeFromNewsletter(email: string): Promise<void> {
  return write((transaction) => deleteSubscriber(transaction, email));
}

export async function getNewsletterRecipients(): Promise<NewsletterRecipients> {
  const emails = await readSubscriberEmails();
  return { recipients: emails.join(", "), count: emails.length };
}
