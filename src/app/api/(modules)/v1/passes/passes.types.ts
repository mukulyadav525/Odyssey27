import { z } from "zod";

export const PASS_STATUSES = ["pending", "declined", "approved", "revoked"] as const;
export const PASS_LABELS = {
  pending: "Under review", declined: "Not selected", approved: "Approved", revoked: "Revoked",
} as const;

/** The three passes on the Passes page. A Baraati pass is for one day, so each day is its own type. */
export const PASS_TYPES = ["baraati-1", "baraati-2", "sangeet", "shaadi"] as const;
export type PassType = (typeof PASS_TYPES)[number];
export const PASS_TYPE_LABELS: Record<PassType, string> = {
  "baraati-1": "Baraati, Day 1", "baraati-2": "Baraati, Day 2", sangeet: "Sangeet", shaadi: "Shaadi",
};
/** Applications sent before passes had types have none. */
export const passTypeLabel = (type: PassType | null): string => type ? PASS_TYPE_LABELS[type] : "Not chosen";

export const PASS_CODE = z.string().regex(/^[A-Za-z0-9_-]{43}$/, "Enter a valid pass code.");
const REQUEST_ID = z.uuid();
const VERSION = z.number().int().positive();
const NAME = z.string().trim().min(1, "Enter your name.").max(120).regex(/^[^\p{Cc}\p{Cf}]+$/u, "Check the name.");
const PHONE = z.string().trim().max(32).regex(/^\+?[\d ()-]+$/, "Check the phone number.")
  .refine((phone) => /^\d{7,15}$/.test(phone.replace(/\D/g, "")), "Enter a phone number with 7 to 15 digits.");

export const APPLICATION_INPUT = z.object({ requestId: REQUEST_ID, name: NAME, phone: PHONE, pass: z.enum(PASS_TYPES, "Pick a pass.") });
export const PASS_ACTION = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["approve", "decline", "reconsider", "revoke"]), requestId: REQUEST_ID, version: VERSION }),
  z.object({ action: z.literal("rename"), requestId: REQUEST_ID, version: VERSION, name: NAME }),
]);
export const SETTINGS_ACTION = z.discriminatedUnion("action", [
  z.object({ action: z.literal("capacity"), requestId: REQUEST_ID, version: VERSION, capacity: z.number().int().min(0).max(1_000_000) }),
  z.object({ action: z.literal("registration"), requestId: REQUEST_ID, version: VERSION, open: z.boolean() }),
  z.object({ action: z.literal("clear"), requestId: REQUEST_ID, version: VERSION, confirmation: z.literal("CLEAR") }),
  z.object({ action: z.literal("end time"), requestId: REQUEST_ID, version: VERSION, endsAt: z.iso.datetime({ offset: true }).nullable() }),
  z.object({ action: z.literal("close"), requestId: REQUEST_ID, version: VERSION, stopRegistration: z.boolean() }),
]);
export const SCAN_INPUT = z.object({ requestId: REQUEST_ID, code: PASS_CODE });
export const LIST_QUERY = z.object({
  search: z.string().trim().max(150).optional(),
  domain: z.string().trim().toLowerCase().regex(/^[a-z0-9.-]{1,253}$/).optional(),
  status: z.enum(PASS_STATUSES).optional(),
  pass: z.enum(PASS_TYPES).optional(),
  from: z.iso.date().optional(),
  through: z.iso.date().optional(),
  before: z.string().regex(/^\d+$/).transform(Number).pipe(VERSION).optional(),
}).refine(({ from, through }) => !from || !through || from <= through, "Check the date range.");

export type ApplicationInput = z.infer<typeof APPLICATION_INPUT>;
export type PassAction = z.infer<typeof PASS_ACTION>;
export type SettingsAction = z.infer<typeof SETTINGS_ACTION>;
export type ScanInput = z.infer<typeof SCAN_INPUT>;
export type ListQuery = z.infer<typeof LIST_QUERY>;
export type PassStatus = (typeof PASS_STATUSES)[number];

export type ApplicationSummary = {
  id: number; name: string; email: string; status: PassStatus; pass: PassType | null;
  version: number; createdAt: number; updatedAt: number;
};
export type ApplicationRecord = ApplicationSummary & { phone: string; code: string | null; round: number };
export type PassSettings = {
  capacity: number; open: boolean; round: number; version: number; endsAt: number | null; dataUntil: number | null; retainedAt: number | null; aggregate: string | null;
};
export type PassReport = {
  statuses: Record<PassStatus, number>;
  issued: number; revocations: number; active: number; remaining: number;
  checks: number; validChecks: number; distinctVerified: number;
};
export type PassHistory = { action: string; actor: "guest" | "staff"; at: number; applicationId: number | null };
export type PassDashboard = {
  settings: Omit<PassSettings, "aggregate">;
  pendingInRound: number;
  ended: boolean;
  restricted: boolean;
  report: PassReport;
  history: PassHistory[];
  items: ApplicationSummary[];
  next: number | null;
};
export type GuestPass = {
  email: string; open: boolean; ended: boolean;
  application: { name: string; pass: PassType | null; status: PassStatus; code: string | null } | null;
};
export type ScanResult = { status: "valid"; name: string; email: string; pass: PassType | null } | { status: "revoked" | "expired" | "unknown" };
