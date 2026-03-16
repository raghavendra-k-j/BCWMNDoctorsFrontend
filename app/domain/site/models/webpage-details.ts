import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { isValidUrl } from "@/core/utils/url-utils";
import { z } from 'zod';
import { ActorInfoSchema } from "@/domain/common/models/actor-info";

export const WebPageDetailsSchema = z.object({
    webpageId: z.coerce.string(),
    webpageSlug: z.string(),
    title: z.string(),
    subtitle: z.string().nullable(),
    content: z.string(),
    webpageType: z.string().nullable().optional(),
    createdAt: z.coerce.date(),
    creator: ActorInfoSchema.nullable(),
    updatedAt: z.coerce.date(),
    updater: ActorInfoSchema.nullable(),
});

export type WebPageDetails = z.infer<typeof WebPageDetailsSchema>;

export function parseWebPageDetails(json: JsonObject): WebPageDetails {
    const parsed = WebPageDetailsSchema.parse(json);
    if (!parsed.webpageType) {
        return { ...parsed, webpageType: isValidUrl(parsed.content.trim()) ? 'URL' : 'PAGE' };
    }
    return parsed;
}

