import { z } from "zod";

export const MeetingRealtimeStatusItemSchema = z.object({
    apptId: z.coerce.string(),
    isLive: z.boolean(),
});

export type MeetingRealtimeStatusItem = z.infer<typeof MeetingRealtimeStatusItemSchema>;

export const MeetingRealtimeStatusResSchema = z.object({
    contents: z.array(MeetingRealtimeStatusItemSchema),
});

export type MeetingRealtimeStatusRes = z.infer<typeof MeetingRealtimeStatusResSchema>;
