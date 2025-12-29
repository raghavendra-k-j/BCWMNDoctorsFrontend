import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { z } from 'zod';

export const WebPageDetailsSchema = z.object({
    webpageId: z.coerce.string(),
    webpageSlug: z.string(),
    title: z.string(),
    subtitle: z.string().nullable(),
    content: z.string(),
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().transform(val => new Date(val)),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
});

export type WebPageDetails = z.infer<typeof WebPageDetailsSchema>;

export function parseWebPageDetails(json: JsonObject): WebPageDetails {
    return WebPageDetailsSchema.parse(json);
}

