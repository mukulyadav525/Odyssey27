import { database, type DatabaseTransaction } from "@/app/api/(common)/config/database.config";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import { USER_ACCOUNT, type GoogleIdentity, type OAuthFlow, type UserAccount } from "./users.types";

export async function insertOAuthFlow(
  transaction: DatabaseTransaction, hash: string, flow: OAuthFlow, now: number, expires: number,
): Promise<void> {
  await transaction.execute({ sql: "DELETE FROM user_auth WHERE expires_at_ms <= ?", args: [now] });
  await transaction.execute({
    sql: "INSERT INTO user_auth (token_hash, kind, verifier, nonce, expires_at_ms) VALUES (?, 'oauth', ?, ?, ?)",
    args: [hash, flow.verifier, flow.nonce, expires],
  });
}

export async function takeOAuthFlow(transaction: DatabaseTransaction, hash: string, now: number): Promise<OAuthFlow | null> {
  const { rows: [row] } = await transaction.execute({
    sql: "DELETE FROM user_auth WHERE token_hash = ? AND kind = 'oauth' AND expires_at_ms > ? RETURNING verifier, nonce",
    args: [hash, now],
  });
  return row ? { verifier: String(row.verifier), nonce: String(row.nonce) } : null;
}

export async function readPassResetMarker(transaction: DatabaseTransaction): Promise<string | null> {
  const { rows: [row] } = await transaction.execute(
    "SELECT request_id FROM pass_activity WHERE action = 'clear pass data' AND request_scope = 'settings' ORDER BY id DESC LIMIT 1",
  );
  return row ? String(row.request_id) : null;
}

export async function getOrCreateAccount(
  transaction: DatabaseTransaction, identity: GoogleIdentity,
): Promise<UserAccount> {
  await transaction.execute({
    sql: `INSERT INTO users (id, google_subject, email)
      VALUES (MAX(COALESCE((SELECT version FROM pass_config WHERE id = 1), 1),
        COALESCE((SELECT MAX(id) FROM users), 0) + 1), ?, ?) ON CONFLICT DO NOTHING`,
    args: [identity.subject, identity.email],
  });
  const { rows: [row] } = await transaction.execute({
    sql: "SELECT id, email, role FROM users WHERE google_subject = ?", args: [identity.subject],
  });
  if (!row || row.email !== identity.email) throw ApiError.conflict("Use the Google account and email you first signed in with.");
  return USER_ACCOUNT.parse(row);
}

export async function insertSession(
  transaction: DatabaseTransaction, accountId: number, hash: string, expires: number,
): Promise<void> {
  await transaction.execute({
    sql: "INSERT INTO user_auth (token_hash, kind, guest_id, expires_at_ms) VALUES (?, 'session', ?, ?)",
    args: [hash, accountId, expires],
  });
}

export async function deleteSession(transaction: DatabaseTransaction, hash: string): Promise<void> {
  await transaction.execute({ sql: "DELETE FROM user_auth WHERE token_hash = ? AND kind = 'session'", args: [hash] });
}

export async function findAccountBySession(
  hash: string, now: number, connection: Pick<DatabaseTransaction, "execute"> = database(),
): Promise<UserAccount | null> {
  const { rows: [row] } = await connection.execute({
    sql: `SELECT account.id, account.email, account.role FROM user_auth session JOIN users account ON account.id = session.guest_id
      WHERE session.token_hash = ? AND session.kind = 'session' AND session.expires_at_ms > ?`,
    args: [hash, now],
  });
  return row ? USER_ACCOUNT.parse(row) : null;
}
