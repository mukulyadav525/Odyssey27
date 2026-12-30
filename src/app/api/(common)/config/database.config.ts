import { getStaffRequest } from "../middleware/staff-context";
import { appendStaffAudit, verifyStaffWrite } from "./staff-audit.queries";
import { setTimeout as delay } from "node:timers/promises";
import { LibsqlError, createClient, type Client, type InValue, type Transaction } from "@libsql/client";
import ApiError from "../utils/api-error.utils";
import { ENV } from "./env.config";

export type DatabaseTransaction = Transaction;
export type DatabaseValue = InValue;

const localDatabase = ENV.databaseUrl?.startsWith("file:") ?? false;
let client: Client | undefined;
let localDatabaseReady: Promise<void> | undefined;
let localWriter = Promise.resolve();

export function database(): Client {
  const url = ENV.databaseUrl;
  if (!url) throw new ApiError(503, "Set TURSO_DATABASE_URL to connect the database.");
  return client ??= createClient({ url, authToken: ENV.databaseToken, ...(localDatabase ? { timeout: 5000 } : {}) });
}

async function readyDatabase(): Promise<Client> {
  const connection = database();
  if (localDatabase) {
    localDatabaseReady ??= connection.execute("PRAGMA journal_mode = WAL").then(({ rows: [row] }): void => {
      if (row?.journal_mode !== "wal" && row?.journal_mode !== "memory") {
        throw new Error("The local database could not enable WAL.");
      }
    }).catch((error: unknown) => {
      localDatabaseReady = undefined;
      throw error;
    });
    await localDatabaseReady;
  }
  return connection;
}

const WRITE_ATTEMPTS = 7;

async function beginWrite(): Promise<Transaction> {
  const connection = await readyDatabase();
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await connection.transaction("write");
    } catch (error) {
      if (localDatabase || !(error instanceof LibsqlError) || !["SQLITE_BUSY", "SQLITE_LOCKED"].includes(error.code)
        || attempt >= WRITE_ATTEMPTS - 1) throw error;
      await delay(15 * 2 ** attempt + Math.floor(Math.random() * 15));
    }
  }
}

export function write<T>(
  operation: (connection: Transaction) => Promise<T>, { recordAudit = true }: { recordAudit?: boolean } = {},
): Promise<T> {
  if (!localDatabase) return runWrite(operation, recordAudit);
  const result = localWriter.then(() => runWrite(operation, recordAudit));
  localWriter = result.then(() => undefined, () => undefined);
  return result;
}

async function runWrite<T>(operation: (connection: Transaction) => Promise<T>, recordAudit: boolean): Promise<T> {
  const transaction = await beginWrite();
  const staff = getStaffRequest();
  try {
    if (staff) await verifyStaffWrite(transaction, staff);
    const result = await operation(transaction);
    if (staff && recordAudit) await appendStaffAudit(transaction, staff, "committed", null);
    await transaction.commit();
    if (staff) staff.committed = true;
    return result;
  } catch (error) {
    if (!transaction.closed) {
      try { await transaction.rollback(); } catch {}
    }
    throw error;
  } finally {
    transaction.close();
  }
}

export function nextUpdatedAt(previous: number = 0): number {
  return Math.max(Date.now(), previous + 1);
}

export async function read<T>(operation: (connection: Transaction) => Promise<T>): Promise<T> {
  const transaction = await (await readyDatabase()).transaction("read");
  try {
    return await operation(transaction);
  } finally {
    transaction.close();
  }
}
