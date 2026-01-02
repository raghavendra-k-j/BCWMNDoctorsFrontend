import type { JsonObject } from "@/core/types/json";
import z from "zod";
import { ConsentAcceptanceJsonSchema, parseConsentAcceptance } from "./consent-acceptance";
import { DoctorProfileSetupStatusSchema } from "./doctor-profile-setup-status";
import { PasswordChangeRequirement } from "./password-change-requirement";
import { EmailVerificationStatusSchema, PhoneVerificationStatusSchema } from "./verification-status";

export const AccountSetupStatusSchema = z.object({
    consentAcceptance: ConsentAcceptanceJsonSchema.transform((v) => parseConsentAcceptance(v)),
    passwordChangeRequirement: z.enum(PasswordChangeRequirement),
    phoneVerification: PhoneVerificationStatusSchema,
    emailVerification: EmailVerificationStatusSchema,
    doctorProfileSetup: DoctorProfileSetupStatusSchema.nullable(),
    doctorProfileSetup: DoctorProfileSetupStatusSchema.nullable(),
    accountSetupCompleted: z.boolean(),
});

export type AccountSetupStatus = z.infer<typeof AccountSetupStatusSchema>;
export function parseAccountSetupStatus(json: JsonObject): AccountSetupStatus {
    return AccountSetupStatusSchema.parse(json);
}