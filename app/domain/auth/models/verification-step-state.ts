import { z } from "zod";
import { VerificationModeSchema } from "@/domain/common/models/verification-mode";
import { OtpSessionDataSchema } from "@/domain/common/models/otp-session-data";

export const VerificationStepStateSchema = z.object({
    verificationMode: VerificationModeSchema,
    maskedIdentifier: z.string().nullable(),
    otpSessionData: OtpSessionDataSchema.nullable(),
    mustVerify: z.boolean(),
    canEditIdentifier: z.boolean(),
});

export type VerificationStepState = z.infer<typeof VerificationStepStateSchema>;
