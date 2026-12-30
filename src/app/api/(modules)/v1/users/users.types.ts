import { STAFF_ROLES, USER_ROLES, type StaffRole } from "@/lib/staff/access";
import { z } from "zod";

export const AUTH_SECRET = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const CALLBACK_QUERY = z.object({ state: AUTH_SECRET, code: z.string().min(1).max(4096) });

export type GuestAccount = { id: number; email: string };
const USER_ROLE = z.enum(USER_ROLES);
export const STAFF_ROLE = z.enum(STAFF_ROLES);
export const STAFF_AUDIT_OUTCOME = z.enum(["committed", "completed", "denied", "failed"]);
export const USER_ACCOUNT = z.object({ id: z.number().int().positive(), email: z.string(), role: USER_ROLE });

export type UserAccount = z.infer<typeof USER_ACCOUNT>;
export type StaffAuditOutcome = z.infer<typeof STAFF_AUDIT_OUTCOME>;
export type GoogleIdentity = { subject: string; email: string };
export type OAuthFlow = { verifier: string; nonce: string };

const CURSOR = z.string().regex(/^\d+$/).transform(Number).pipe(z.number().int().positive()).optional();
export const STAFF_USER_FILTER = z.object({ before: CURSOR, search: z.string().trim().max(254).optional() });
export const STAFF_AUDIT_FILTER = z.object({ before: CURSOR, search: z.string().trim().max(254).optional(), role: STAFF_ROLE.optional() });
export const CLEAR_STAFF_AUDIT = z.object({ action: z.literal("clear"), confirmation: z.literal("CLEAR") });
export const CHANGE_ROLE = z.object({ role: USER_ROLE, previousRole: USER_ROLE });

export type StaffUserFilter = z.infer<typeof STAFF_USER_FILTER>;
export type StaffAuditFilter = z.infer<typeof STAFF_AUDIT_FILTER>;
export type RoleChange = z.infer<typeof CHANGE_ROLE>;
export type StaffAuditEntry = {
  id: number; email: string; role: StaffRole; method: string; target: string;
  outcome: StaffAuditOutcome; status: number | null; detail: string | null; at: number;
};
export type StaffPageResult<Row> = { items: Row[]; next: number | null };
