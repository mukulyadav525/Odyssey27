import { createHash, randomBytes } from "node:crypto";
import { CodeChallengeMethod, OAuth2Client } from "google-auth-library";
import { z } from "zod";
import { isStaffRole } from "@/lib/staff/access";
import { appendStaffAudit } from "@/app/api/(common)/config/staff-audit.queries";
import { write, type DatabaseTransaction } from "@/app/api/(common)/config/database.config";
import { ENV } from "@/app/api/(common)/config/env.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import {
  deleteSession, findAccountBySession, getOrCreateAccount, insertOAuthFlow, insertSession, readPassResetMarker, takeOAuthFlow,
} from "./users.queries";
import type { GoogleIdentity, UserAccount } from "./users.types";

export const AUTH_FLOW_SECONDS = 600;
export const SESSION_SECONDS = 7 * 24 * 60 * 60;
const EMAIL = z.email().max(254);

function newSecret(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSecret(secret: string): string {
  return createHash("sha256").update(secret).digest("hex");
}

export function canSignIn(): boolean {
  return Boolean(ENV.passesClientId && ENV.passesClientSecret && ENV.passesOrigin);
}

function googleClient(): OAuth2Client {
  if (!canSignIn()) throw new ApiError(503, "Google sign-in is unavailable.");
  return new OAuth2Client({
    clientId: ENV.passesClientId,
    clientSecret: ENV.passesClientSecret,
    redirectUri: `${ENV.passesOrigin}/api/v1/auth/google/callback`,
  });
}

export async function startGoogleSignIn(): Promise<{ state: string; url: string }> {
  const client = googleClient();
  const { codeVerifier, codeChallenge } = await client.generateCodeVerifierAsync();
  if (!codeChallenge) throw new ApiError(503, "Google sign-in is unavailable.");
  const state = newSecret();
  const nonce = newSecret();
  const now = Date.now();
  await write((transaction) =>
    insertOAuthFlow(transaction, hashSecret(state), { verifier: codeVerifier, nonce }, now, now + AUTH_FLOW_SECONDS * 1000));
  const url = new URL(client.generateAuthUrl({
    scope: ["openid", "email"], state, code_challenge: codeChallenge, code_challenge_method: CodeChallengeMethod.S256,
    prompt: "select_account",
  }));
  url.searchParams.set("nonce", nonce);
  return { state, url: url.toString() };
}

async function createSession(
  transaction: DatabaseTransaction, identity: GoogleIdentity, previous: string | undefined,
): Promise<{ token: string; account: UserAccount }> {
  const account = await getOrCreateAccount(transaction, identity);
  if (previous) await deleteSession(transaction, hashSecret(previous));
  const session = newSecret();
  const expires = Date.now() + SESSION_SECONDS * 1000;
  await insertSession(transaction, account.id, hashSecret(session), expires);
  const { role, id, email } = account;
  if (isStaffRole(role)) await appendStaffAudit(transaction, {
    actor: { role, id, email }, method: "GET", target: "auth/google/callback", detail: "Sign in",
  }, "committed", null);
  return { token: session, account };
}

export async function finishGoogleSignIn(
  state: string, code: string, previous: string | undefined,
): Promise<{ token: string; account: UserAccount }> {
  const client = googleClient();
  const { flow, resetMarker } = await write(async (transaction) => ({
    flow: await takeOAuthFlow(transaction, hashSecret(state), Date.now()),
    resetMarker: await readPassResetMarker(transaction),
  }));
  if (!flow) throw ApiError.badRequest("Start Google sign-in again.");
  const { tokens } = await client.getToken({ code, codeVerifier: flow.verifier });
  if (!tokens.id_token) throw ApiError.unAuthorized("Google sign-in failed.");
  const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: ENV.passesClientId });
  const payload = ticket.getPayload();
  const email = EMAIL.safeParse(payload?.email?.trim().toLowerCase());
  if (!payload?.sub || payload.nonce !== flow.nonce || payload.email_verified !== true || !email.success) {
    throw ApiError.unAuthorized("Use a Google account with a verified email.");
  }
  const identity = { subject: payload.sub, email: email.data };
  return write(async (transaction): Promise<{ token: string; account: UserAccount }> => {
    if (await readPassResetMarker(transaction) !== resetMarker) throw ApiError.badRequest("Start Google sign-in again.");
    return createSession(transaction, identity, previous);
  });
}

export async function readUserSession(session: string): Promise<{ account: UserAccount; hash: string } | null> {
  if (!canSignIn()) return null;
  const hash = hashSecret(session);
  const account = await findAccountBySession(hash, Date.now());
  return account ? { account, hash } : null;
}

export async function endUserSession(session: string | undefined): Promise<void> {
  if (!session || !ENV.databaseUrl) return;
  const hash = hashSecret(session);
  await write(async (transaction): Promise<void> => {
    const account = await findAccountBySession(hash, Date.now(), transaction);
    await deleteSession(transaction, hash);
    if (account && isStaffRole(account.role)) await appendStaffAudit(transaction, {
      actor: { ...account, role: account.role }, method: "POST", target: "auth/logout", detail: "Sign out",
    }, "committed", null);
  });
}
