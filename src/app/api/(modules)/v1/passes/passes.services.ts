import { createHash, randomBytes } from "node:crypto";
import { read, write, type DatabaseTransaction } from "@/app/api/(common)/config/database.config";
import { getStaffRequest } from "@/app/api/(common)/middleware/staff-context";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import type { GuestAccount } from "../users/users.types";
import {
  addVerification, advanceReviewVersion, clearPassData, closePending, collectReport, countActive, countPending, deletePassCategory,
  findPassByCode, findRequest, listApplications, readApplication,
  readGuestApplications, readPassCatalog, readHistory, readSettings, saveActivity, savePassCategory, submitApplication, updateApplication, updateSettings, type PassAudit,
} from "./passes.queries";
import type {
  ApplicationInput, ApplicationSummary, GuestPass, ListQuery, PassAction, PassDashboard, PassHistory,
  PassSettings, PassStatus, ScanInput, ScanResult, SettingsAction,
} from "./passes.types";

const PAGE_SIZE = 40;
const EXPORT_LIMIT = 10_000;

type Receipt = { success: true; affected?: number };
type SavedChange = PassAudit & { affected?: number };
type ApplicationDetails = ApplicationSummary & { phone: string; history: PassHistory[] };

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function hasRestrictedData(settings: PassSettings, now: number): boolean {
  return settings.retainedAt !== null || (settings.dataUntil !== null && now >= settings.dataUntil);
}

function requireActiveData(settings: PassSettings): void {
  if (hasRestrictedData(settings, Date.now())) throw new ApiError(410, "The passes service has closed.");
}

function hasEnded(settings: Pick<PassSettings, "endsAt">, now: number): boolean {
  return settings.endsAt !== null && now >= settings.endsAt;
}

function requireVersion(actual: number, requested: number): void {
  if (actual !== requested) throw ApiError.conflict("The data changed. Reload it and try again.");
}

async function performOnce(
  scope: string, requestId: string, input: unknown, operation: (transaction: DatabaseTransaction) => Promise<SavedChange>,
): Promise<Receipt> {
  const fingerprint = hash(JSON.stringify(input));
  return write(async (transaction): Promise<Receipt> => {
    const existing = await findRequest(transaction, scope, requestId);
    if (existing) {
      if (existing.fingerprint !== fingerprint) throw ApiError.conflict("Start a new request for this change.");
      return JSON.parse(existing.receipt) as Receipt;
    }
    const event = await operation(transaction);
    const staff = getStaffRequest();
    if (staff) staff.detail = event.action;
    const result: Receipt = event.affected === undefined ? { success: true } : { success: true, affected: event.affected };
    await saveActivity(transaction, event, { scope, id: requestId, fingerprint, receipt: JSON.stringify(result) });
    return result;
  });
}

export const getPassCatalog = () => read(readPassCatalog);

export function getGuestPass(account: GuestAccount): Promise<GuestPass> {
  return read(async (connection): Promise<GuestPass> => {
    const settings = await readSettings(connection);
    requireActiveData(settings);
    const applications = await readGuestApplications(connection, account);
    const ended = hasEnded(settings, Date.now());
    return {
      email: account.email, open: settings.open && !ended, ended,
      applications: applications.map(({ id, name, passes, status, code }) => ({
        id, name, passes, status, code: !ended && status === "approved" ? code : null,
      })),
    };
  });
}

export function applyForPass(account: GuestAccount, input: ApplicationInput): Promise<Receipt> {
  return performOnce(`guest:${account.id}`, input.requestId, input, async (transaction): Promise<SavedChange> => {
    const settings = await readSettings(transaction);
    requireActiveData(settings);
    const at = Date.now();
    if (!settings.open || hasEnded(settings, at)) throw ApiError.conflict("Pass registration is closed.");
    const catalog = await readPassCatalog(transaction);
    if (input.passes.some((slug) => !catalog.some((category) => category.slug === slug && !category.archived))) {
      throw ApiError.badRequest("Select an available pass from the list.");
    }
    const applications = await readGuestApplications(transaction, account);
    if (applications.some((application) => application.passes.some((slug) => input.passes.includes(slug)))) {
      throw ApiError.conflict("You already applied for at least one of these passes.");
    }
    const applicationId = await submitApplication(transaction, account, input, settings.round, at);
    await advanceReviewVersion(transaction);
    return { action: "submit", actor: "guest", at, guestId: account.id, applicationId };
  });
}

const ALLOWED_STATUS = {
  approve: ["pending", "declined", "revoked"],
  decline: ["pending"],
  reconsider: ["declined"],
  revoke: ["approved"],
} satisfies Record<Exclude<PassAction["action"], "rename">, PassStatus[]>;

const NEXT_STATUS = { approve: "approved", decline: "declined", reconsider: "pending", revoke: "revoked" } as const;

export function changeApplication(id: number, command: PassAction): Promise<Receipt> {
  return performOnce("staff", command.requestId, { id, command }, async (transaction): Promise<SavedChange> => {
    const settings = await readSettings(transaction);
    requireActiveData(settings);
    const application = await readApplication(transaction, id);
    if (!application) throw ApiError.notFound("Application unavailable.");
    requireVersion(application.version, command.version);
    const action = command.action;
    if (action !== "rename" && !(ALLOWED_STATUS[action] as readonly PassStatus[]).includes(application.status)) {
      throw ApiError.conflict("This application cannot move to that status.");
    }
    const now = Date.now();
    if (action === "approve" && hasEnded(settings, now)) throw ApiError.conflict("Passes have ended.");
    if (action === "approve" && await countActive(transaction) >= settings.capacity) {
      throw ApiError.conflict("There are no places available.");
    }
    await updateApplication(transaction, id, application.version, {
      status: action === "rename" ? application.status : NEXT_STATUS[action],
      name: command.action === "rename" ? command.name : application.name,
      code: action === "approve" ? randomBytes(32).toString("base64url") : application.code,
      round: action === "reconsider" ? settings.round : application.round,
      now,
    });
    await advanceReviewVersion(transaction);
    return { action, actor: "staff", at: now, guestId: application.guestId, applicationId: id };
  });
}

export function changePassSettings(command: SettingsAction): Promise<Receipt> {
  return performOnce("settings", command.requestId, command, async (transaction): Promise<SavedChange> => {
    const settings = await readSettings(transaction);
    const at = Date.now();
    requireVersion(settings.version, command.version);
    if (command.action === "clear") {
      await clearPassData(transaction);
      return { action: "clear pass data", actor: "staff", at };
    }
    if (command.action === "end time") {
      if (settings.retainedAt !== null) throw new ApiError(410, "Pass records have been archived.");
      const endsAt = command.endsAt === null ? null : Date.parse(command.endsAt);
      await updateSettings(transaction, { ...settings, endsAt });
      return { action: "set end time", actor: "staff", at, details: command.endsAt ?? "cleared" };
    }
    requireActiveData(settings);
    if (command.action === "add category" || command.action === "edit category" || command.action === "archive category" || command.action === "delete category") {
      const category = (await readPassCatalog(transaction)).find(({ slug }) => slug === command.slug);
      if (command.action === "add category") {
        if (category) throw ApiError.conflict("That pass ID is already in use.");
        await savePassCategory(transaction, command);
      } else {
        if (!category) throw ApiError.notFound("Pass category unavailable.");
        if (command.action === "delete category") await deletePassCategory(transaction, category);
        else if (command.action === "archive category") await savePassCategory(transaction, { ...category, archived: command.archived });
        else await savePassCategory(transaction, { ...category, ...command });
      }
      await advanceReviewVersion(transaction);
      const action = command.action === "archive category" && !command.archived ? "restore category" : command.action;
      return { action, actor: "staff", at, details: command.slug };
    }
    if (command.action === "capacity") {
      if (command.capacity < await countActive(transaction)) throw ApiError.conflict("Capacity cannot be below the active pass count.");
      await updateSettings(transaction, { ...settings, capacity: command.capacity });
      return { action: "capacity", actor: "staff", at, details: String(command.capacity) };
    }
    if (command.action === "registration") {
      if (command.open && hasEnded(settings, at)) throw ApiError.conflict("Change the end time before opening registration.");
      await updateSettings(transaction, { ...settings, open: command.open });
      return { action: command.open ? "open registration" : "pause registration", actor: "staff", at };
    }
    const affected = await closePending(transaction, settings.round, at);
    await updateSettings(transaction, { ...settings, round: settings.round + 1, open: settings.open && !command.stopRegistration });
    return {
      action: "close review", actor: "staff", at, affected,
      details: JSON.stringify({ round: settings.round, affected, stop: command.stopRegistration }),
    };
  });
}

export function checkPass({ requestId, code }: ScanInput): Promise<ScanResult> {
  return write(async (transaction): Promise<ScanResult> => {
    const settings = await readSettings(transaction);
    const now = Date.now();
    requireActiveData(settings);
    const application = await findPassByCode(transaction, code);
    const status = application?.status === "revoked" ? "revoked" : application?.status === "approved"
      ? hasEnded(settings, now) ? "expired" : "valid" : "unknown";
    await addVerification(transaction, requestId, hash(code), application, status, now);
    if (status === "valid" && application) return { status, name: application.name, email: application.email, passes: application.passes };
    return { status: status === "valid" ? "unknown" : status };
  });
}

export function getPassDashboard(query: ListQuery): Promise<PassDashboard> {
  return read(async (connection): Promise<PassDashboard> => {
    const { aggregate, ...settings } = await readSettings(connection);
    const now = Date.now();
    const restricted = hasRestrictedData({ ...settings, aggregate }, now);
    const report = await collectReport(connection, restricted ? {} : query, { ...settings, aggregate });
    const items = restricted ? [] : await listApplications(connection, query, PAGE_SIZE + 1);
    const page = items.slice(0, PAGE_SIZE);
    return {
      settings, report, catalog: await readPassCatalog(connection), items: page, ended: hasEnded(settings, now), restricted, next: items.length > PAGE_SIZE ? page.at(-1)?.id ?? null : null,
      pendingInRound: restricted ? 0 : await countPending(connection, settings.round),
      history: restricted ? [] : await readHistory(connection),
    };
  });
}

export function getApplicationDetails(id: number): Promise<ApplicationDetails> {
  return read(async (connection): Promise<ApplicationDetails> => {
    requireActiveData(await readSettings(connection));
    const record = await readApplication(connection, id);
    if (!record) throw ApiError.notFound("Application unavailable.");
    const { code, round, guestId, ...details } = record;
    return { ...details, history: await readHistory(connection, id) };
  });
}

export function getPassExport(query: ListQuery): Promise<ApplicationSummary[]> {
  return read(async (connection): Promise<ApplicationSummary[]> => {
    requireActiveData(await readSettings(connection));
    const rows = await listApplications(connection, { ...query, before: undefined }, EXPORT_LIMIT + 1);
    if (rows.length > EXPORT_LIMIT) throw ApiError.badRequest("Use filters to export up to 10,000 applications at a time.");
    return rows;
  });
}
