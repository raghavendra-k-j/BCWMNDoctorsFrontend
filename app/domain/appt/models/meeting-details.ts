import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

export const MeetingDetailsSchema = z.object({
    sessionId: z.string(),
    sessionToken: z.string(),
    userName: z.string(),
});

export type MeetingDetails = z.infer<typeof MeetingDetailsSchema>;

export function parseMeetingDetails(json: JsonObject): MeetingDetails {
    return MeetingDetailsSchema.parse(json);
}
