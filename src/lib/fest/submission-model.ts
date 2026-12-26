export const ratingValues = [1, 2, 3, 4, 5] as const;

export const feedbackMetrics = {
  rating: "Overall experience",
  wayfinding_rating: "Finding your way",
  organisation_rating: "Event organisation",
} as const;

export type FeedbackMetric = keyof typeof feedbackMetrics;
export type FeedbackReport = Record<FeedbackMetric, number[]>;

const requestStatuses = ["new", "approved", "declined"] as const;

export const submissions = {
  "accommodation-requests": {
    label: "Accommodation", title: "name", statuses: requestStatuses,
    fields: { name: "Name", college: "College", email: "Email", phone: "Phone", arriving: "Arriving", leaving: "Leaving", guests: "Guests" },
  },
  "ambassador-applications": {
    label: "Ambassadors", title: "name", statuses: ["new", "shortlisted", "accepted", "declined"],
    fields: { name: "Name", college: "College", email: "Email", course: "Year and course", instagram: "Instagram", societies: "Societies", why: "Motivation" },
  },
  "press-requests": {
    label: "Press", title: "publication", statuses: requestStatuses,
    fields: { name: "Name", publication: "Publication", email: "Email", link: "Link to work" },
  },
  "lost-reports": {
    label: "Lost reports", title: "what", statuses: ["new", "matched", "resolved"],
    fields: { what: "Item", where: "Last seen", email: "Email" },
  },
  "found-items": {
    label: "Found items", title: "title", statuses: ["available", "returned", "hidden"],
    fields: { title: "Item", category: "Category", description: "Public description", location: "General location", verification: "Private verification detail" },
  },
  feedback: {
    label: "Feedback", title: "category", statuses: [],
    fields: { ...feedbackMetrics, category: "Category", feedback: "Feedback" },
  },
} as const;

export type SubmissionsModule = keyof typeof submissions;
export type VisitorForm = Exclude<SubmissionsModule, "found-items">;

export type PublicFoundItem = {
  id: number;
  title: string;
  category: string;
  description: string;
  location: string;
};

export type Submission = {
  id: number;
  createdAtMs: number;
  updatedAtMs: number | null;
  status: string | null;
  foundItemId: number | null;
  fields: Record<string, string | number>;
};
