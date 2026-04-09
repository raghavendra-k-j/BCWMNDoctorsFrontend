import { z } from "zod";

export const DevicePermissionSchema = z.enum([
    "camera",
    "microphone",
    "speaker"
]);

export const LowBandwidthActionSchema = z.enum(["warn", "block"]);
export type LowBandwidthAction = z.infer<typeof LowBandwidthActionSchema>;

export const MeetingConfigSchema = z.object({
    startWarningSeconds: z.number(),
    earlyJoinWarningSeconds: z.number(),
    minDownloadBandwidthMbps: z.number(),
    minUploadBandwidthMbps: z.number(),
    blockJoinOnLowBandwidth: z.boolean(),
    lowBandwidthAction: LowBandwidthActionSchema,
    requiredDevicePermissions: z.array(DevicePermissionSchema),
    speedTestCacheDurationMs: z.number(),
});

export type MeetingConfig = z.infer<typeof MeetingConfigSchema>;
