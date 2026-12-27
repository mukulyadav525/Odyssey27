import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { ApiError, database } from "./db";
import { boundedBody } from "./http";

export async function artistForm(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data;")) throw new ApiError(422, "Use the artist upload form.");
  const body = await boundedBody(request, 5 * 1024 * 1024);
  const form = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
  const fields = form.get("artist");
  if (typeof fields !== "string") throw new ApiError(422, "Artist details are required.");
  const raw: unknown = JSON.parse(fields);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new ApiError(422, "Invalid artist details.");
  const file = form.get("photo");
  if (file === null) return { raw, photo: null };
  if (!(file instanceof File) || !file.size) throw new ApiError(422, "Choose a JPEG, PNG, or WebP photo.");
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000 });
    const metadata = await image.metadata();
    if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) throw new Error();
    const bytes = await image.rotate().resize({ width: 1200, height: 1200, fit: "inside", withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
    if (bytes.length > 512 * 1024) throw new Error();
    return { raw, photo: { key: randomUUID(), bytes: Uint8Array.from(bytes) } };
  } catch {
    throw new ApiError(422, "Choose a smaller JPEG, PNG, or WebP photo.");
  }
}

export async function artistPhoto(id: number, version: string | null, staff = false) {
  if (!staff && !version) throw new ApiError(404, "Photo unavailable.");
  const { rows } = await database().execute({
    sql: `SELECT photo_key, photo_webp
          FROM artist_reveals WHERE id = ? ${staff ? "" : "AND photo_key = ? AND is_active = 1 AND (reveal_at_ms IS NULL OR reveal_at_ms <= ?)"}`,
    args: staff ? [id] : [id, version, Date.now()],
  });
  if (!rows[0]?.photo_key || !(rows[0].photo_webp instanceof ArrayBuffer)) {
    throw new ApiError(404, "Photo unavailable.");
  }
  return new Response(rows[0].photo_webp, {
    headers: {
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": staff ? "no-store" : "public, max-age=31536000, s-maxage=15",
      ...(staff ? {} : { ETag: `"${version}"` }),
    },
  });
}
