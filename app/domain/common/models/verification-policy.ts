import { z } from "zod";
import { PhoneOtpChannelSchema } from "./phone-otp-channel";

export const PhoneVerificationPolicySchema = z.object({
    enabled: z.boolean(),
    required: z.boolean(),
    otpChannels: z.array(PhoneOtpChannelSchema),
    defaultOtpChannel: PhoneOtpChannelSchema.nullable(),
    otpLength: z.number(),
    resendCooldownSeconds: z.number().optional().default(300),
    maxOtpAttempts: z.number().optional().default(3),
    maxResendAttempts: z.number().optional().default(3),
});

export type PhoneVerificationPolicy = z.infer<typeof PhoneVerificationPolicySchema>;

export const EmailVerificationPolicySchema = z.object({
    enabled: z.boolean(),
    required: z.boolean(),
    otpLength: z.number(),
});

export type EmailVerificationPolicy = z.infer<typeof EmailVerificationPolicySchema>;