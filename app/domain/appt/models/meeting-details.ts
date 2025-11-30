import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

export const MeetingDetailsSchema = z.object({
    sessionId: z.string(),
    sessionToken: z.string(),
    userName: z.string(),
    isHost: z.boolean(),
    startsAt: z.string().transform((value) => new Date(value)),
    endsAt: z.string().transform((value) => new Date(value)),
});

export type MeetingDetails = z.infer<typeof MeetingDetailsSchema>;

export function parseMeetingDetails(json: JsonObject): MeetingDetails {
    const now = new Date();
    const startsAt = now;
    const endsAt = new Date(now.getTime() + 0.5 * 60 * 1000);
    json.startsAt = startsAt.toISOString();
    json.endsAt = endsAt.toISOString();
    json.isHost = true;
    return MeetingDetailsSchema.parse(json);
}
