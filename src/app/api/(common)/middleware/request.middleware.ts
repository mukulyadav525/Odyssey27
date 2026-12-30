import { collegeSite } from "@/lib/fest/backend";
import ApiError from "../utils/api-error.utils";
import { privateJson } from "../utils/http.utils";

const WINDOW_MS = 60_000;

export function checkOrigin(request: Request, collegeAllowed: boolean = false): void {
  const origin = request.headers.get("origin");
  if (collegeAllowed && origin === collegeSite) return;
  if (origin !== null) {
    const url = new URL(request.url);
    const protocol = request.headers.get("x-forwarded-proto") === "https" ? "https:" : url.protocol;
    const host = request.headers.get("host") ?? url.host;
    if (origin !== `${protocol}//${host}`) throw ApiError.forbidden("Request origin is not allowed.");
  }
  if (request.method !== "GET" && request.method !== "HEAD" && request.headers.get("sec-fetch-site") === "cross-site") {
    throw ApiError.forbidden("Request origin is not allowed.");
  }
}

export function createRateLimit(
  globalLimit: number, addressLimit: number, message: string = "Too many requests. Try again in one minute.",
): (request: Request) => Response | null {
  const attempts = new Map<string, number>();
  let windowEnds = 0;
  let totalAttempts = 0;

  return (request: Request): Response | null => {
    const now = Date.now();
    if (now >= windowEnds) {
      attempts.clear();
      totalAttempts = 0;
      windowEnds = now + WINDOW_MS;
    }
    const address = request.headers.get("x-real-ip")?.slice(0, 100);
    const addressAttempts = address ? attempts.get(address) ?? 0 : 0;
    if (totalAttempts >= globalLimit || addressAttempts >= addressLimit) {
      return privateJson({ message }, 429, { "Retry-After": String(Math.ceil((windowEnds - now) / 1000)) });
    }
    totalAttempts += 1;
    if (address) attempts.set(address, addressAttempts + 1);
    return null;
  };
}
