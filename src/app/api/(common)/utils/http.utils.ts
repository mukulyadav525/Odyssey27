import { createHash } from "node:crypto";
import { ZodError } from "zod";
import ApiError from "@/app/api/(common)/utils/api-error.utils";
import type { ApiResponse } from "@/app/api/(common)/utils/api-response.utils";

export function privateJson(data: unknown, status: number = 200, headers?: HeadersInit): Response {
  const response = Response.json(data, { status, headers });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function apiError(error: unknown): Response {
  if (error instanceof ApiError) return privateJson({ message: error.message } satisfies ApiResponse, error.statusCode);
  if (error instanceof ZodError) return privateJson({
    message: "Check the highlighted values.",
    errors: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
  } satisfies ApiResponse, 422);
  if (error instanceof SyntaxError) return privateJson({ message: "Invalid request data." } satisfies ApiResponse, 422);
  console.error("Festival API error.", error instanceof Error ? error.name : "Unknown error");
  return privateJson({ message: "The service is temporarily unavailable." } satisfies ApiResponse, 503);
}

export function publicJson(request: Request, data: unknown, now: number, expiresAt: number, boundaries: (number | null)[] = []): Response {
  const body = JSON.stringify(data);
  const remaining = Math.max(0, Math.min(Math.floor((expiresAt - now) / 1000), ...boundaries.filter((boundary): boundary is number =>
    boundary !== null && boundary > now).map((boundary) => Math.floor((boundary - now) / 1000))));
  const etag = `"${createHash("sha256").update(body).digest("base64url")}"`;
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": `public, max-age=0, s-maxage=${remaining}, must-revalidate`,
    ETag: etag,
  };
  const matches = request.headers.get("if-none-match")?.split(",").some((tag) => ["*", etag, `W/${etag}`].includes(tag.trim()));
  return new Response(matches ? null : body, { status: matches ? 304 : 200, headers });
}

export async function boundedBody(request: Request, maximum: number): Promise<Uint8Array<ArrayBuffer>> {
  if (Number(request.headers.get("content-length")) > maximum) throw new ApiError(413, "File or request is too large.");
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maximum) {
        await reader.cancel();
        throw new ApiError(413, "File or request is too large.");
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Uint8Array.from(Buffer.concat(chunks, size));
}

export async function jsonBody(request: Request, maximum: number = 128 * 1024): Promise<unknown> {
  return JSON.parse(new TextDecoder().decode(await boundedBody(request, maximum)));
}
