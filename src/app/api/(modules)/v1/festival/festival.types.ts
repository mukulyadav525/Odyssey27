import { z } from "zod";
import { announcementSchema, artistSchema, eventSchema, sessionFields, shiftSchema } from "@/lib/fest/model";

export const EVENT_FORM_SCHEMA = eventSchema.extend({ removePhoto: z.boolean().optional() });
export const EVENT_PATCH_SCHEMA = EVENT_FORM_SCHEMA.omit({ slug: true }).partial().extend({
  updatedAtMs: z.number().int().nonnegative().optional(),
});
export const ANNOUNCEMENT_PATCH_SCHEMA = announcementSchema.partial();
export const SESSION_PATCH_SCHEMA = sessionFields.partial().extend({
  updatedAtMs: z.number().int().nonnegative().optional(),
  announcement: announcementSchema.omit({ eventId: true }).optional(),
});
export const ARTIST_FORM_SCHEMA = artistSchema.extend({ removePhoto: z.boolean().optional() });
export const ARTIST_PATCH_SCHEMA = ARTIST_FORM_SCHEMA.partial();

export type EventInput = z.infer<typeof EVENT_PATCH_SCHEMA>;
export type SessionInput = z.infer<typeof SESSION_PATCH_SCHEMA>;
export type AnnouncementInput = z.infer<typeof ANNOUNCEMENT_PATCH_SCHEMA>;
export type ArtistInput = z.infer<typeof ARTIST_PATCH_SCHEMA>;
export type ShiftInput = z.infer<typeof shiftSchema>;
