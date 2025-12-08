import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

export const DevicePermissionSchema = z.enum([
    "camera",
    "microphone",
    "speaker"
]);

export const MeetingConfigSchema = z.object({
    endWarningSeconds: z.number(),
    startWarningSeconds: z.number(),
    minDownloadBandwidthMbps: z.number(),
    minUploadBandwidthMbps: z.number(),
    blockJoinOnLowBandwidth: z.boolean(),
    requiredDevicePermissions: z.array(DevicePermissionSchema),
    speedTestCacheDurationMs: z.number(),
});


export function parseMeetingConfig(json: JsonObject) {
    return MeetingConfigSchema.parse(json);
}

export type MeetingConfig = z.infer<typeof MeetingConfigSchema>;
