import { verify } from "@node-rs/argon2";
import { ApiError } from "./db";
import { privateJson } from "./http";

const failures = new Map<string, { count: number; until: number }>();
const windowMs = 60_000;
let inFlight = 0;
let sweepAt = 0;

export async function authenticate(request: Request) {
  const configured = process.env.ODD_PASSWORD_HASH;
  const hash = configured?.startsWith("base64:")
    ? Buffer.from(configured.slice(7), "base64").toString("utf8") : configured;
  if (!hash?.startsWith("$argon2id$")) throw new ApiError(503, "Set ODD_PASSWORD_HASH to enable staff access.");
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) throw new ApiError(403, "Request origin is not allowed.");

  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ") || header.length > 1500) return privateJson({ message: "Enter the staff password." }, 401);
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  if (!decoded.startsWith("staff:") || decoded.length <= 6) return privateJson({ message: "Enter the staff password." }, 401);
  const now = Date.now();
  if (now >= sweepAt) {
    for (const [address, entry] of failures) if (entry.until <= now) failures.delete(address);
    sweepAt = now + windowMs;
  }

  const address = request.headers.get("x-real-ip")?.slice(0, 100) || "shared";
  const previous = failures.get(address);
  const attempt = previous && previous.until > now ? previous : { count: 0, until: now + windowMs };
  const globalPrevious = failures.get("global");
  const global = globalPrevious && globalPrevious.until > now ? globalPrevious : { count: 0, until: now + windowMs };
  if (attempt.count >= 10 || global.count >= 45 || inFlight >= 4) {
    return privateJson({ message: "Too many attempts. Try again in one minute." }, 429, { "Retry-After": "60" });
  }
  inFlight += 1;
  try {
    if (await verify(hash, decoded.slice(6))) {
      failures.delete(address);
      return null;
    }
    const recentAddress = failures.get(address);
    const recentGlobal = failures.get("global");
    failures.set(address, { count: (recentAddress?.count ?? 0) + 1, until: attempt.until });
    failures.set("global", { count: (recentGlobal?.count ?? 0) + 1, until: global.until });
    return privateJson({ message: "Incorrect staff password." }, 401);
  } finally { inFlight -= 1; }
}
