import type { JsonObject } from "@/core/types/json";
import z from "zod";
import { ConsentAcceptanceJsonSchema } from "./consent-acceptance";
import { DoctorProfileSetupStatusSchema } from "./doctor-profile-setup-status";
import { PasswordChangeRequirement } from "./password-change-requirement";
import { EmailVerificationStatusSchema, PhoneVerificationStatusSchema } from "./verification-status";

export const AccountSetupStatusSchema = z.object({
    consentAcceptance: ConsentAcceptanceJsonSchema,
    passwordChangeRequirement: z.enum(PasswordChangeRequirement),
    phoneVerification: PhoneVerificationStatusSchema,
    emailVerification: EmailVerificationStatusSchema,
    doctorProfileSetup: DoctorProfileSetupStatusSchema,
    accountSetupCompleted: z.boolean(),
});

export type AccountSetupStatus = z.infer<typeof AccountSetupStatusSchema>;
export function parseAccountSetupStatus(json: JsonObject): AccountSetupStatus {
    return AccountSetupStatusSchema.parse(json);
}

/**
 * Checks if email verification is required for the account setup.
 * Email verification is required when it's not verified AND not skipped.
 */
export function isEmailVerificationRequired(status: AccountSetupStatus): boolean {
    return !status.emailVerification.isVerified && !status.emailVerification.isSkipped;
}

/**
 * Checks if doctor profile setup is required for the account setup.
 * Doctor profile setup is required when the user is a doctor AND
 * the profile is not completed AND not skipped.
 */
export function isDoctorProfileSetupRequired(status: AccountSetupStatus, currentUser: { roleType?: string }): boolean {
    // Only require doctor profile setup for users with 'Doctor' role type
    if (currentUser.roleType !== 'Doctor') {
        return false;
    }
    return !status.doctorProfileSetup.isCompleted && !status.doctorProfileSetup.isSkipped;
}