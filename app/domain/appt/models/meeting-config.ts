import { z } from "zod";

export const DevicePermissionSchema = z.enum([
    "camera",
    "microphone",
    "speaker"
]);

export const MeetingConfigSchema = z.object({
    startWarningSeconds: z.number(),
    earlyJoinWarningSeconds: z.number(),
    minDownloadBandwidthMbps: z.number(),
    minUploadBandwidthMbps: z.number(),
    blockJoinOnLowBandwidth: z.boolean(),
    requiredDevicePermissions: z.array(DevicePermissionSchema),
    speedTestCacheDurationMs: z.number(),
});

export type MeetingConfig = z.infer<typeof MeetingConfigSchema>;
