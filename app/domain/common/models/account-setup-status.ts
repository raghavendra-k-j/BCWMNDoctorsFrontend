import type { JsonObject } from "@/core/types/json";
import z from "zod";
import { ConsentAcceptanceJsonSchema, parseConsentAcceptance, type ConsentAcceptance } from "./consent-acceptance";
import type { CurrentStaffUser } from "./current-staff-user";
import type { CurrentUser } from "./current-user";
import { PasswordChangeRequirement } from "./password-change-requirement";


type AccountSetupStatusProps = {
    consentAcceptance: ConsentAcceptance;
    passwordChangeRequirement: PasswordChangeRequirement;
    emailVerified: boolean;
    doctorProfileCompleted: boolean | null;
}

export class AccountSetupStatus {
    public readonly consentAcceptance: ConsentAcceptance;
    public readonly passwordChangeRequirement: PasswordChangeRequirement;
    public readonly emailVerified: boolean;
    public readonly doctorProfileCompleted: boolean | null;

    constructor({ consentAcceptance, passwordChangeRequirement, emailVerified, doctorProfileCompleted }: AccountSetupStatusProps) {
        this.consentAcceptance = consentAcceptance;
        this.passwordChangeRequirement = passwordChangeRequirement;
        this.emailVerified = emailVerified;
        this.doctorProfileCompleted = doctorProfileCompleted;
    }
}

export const AccountSetupStatusJsonSchema = z.object({
    consentAcceptance: ConsentAcceptanceJsonSchema,
    passwordChangeRequirement: z.enum(PasswordChangeRequirement),
    emailVerified: z.boolean(),
    doctorProfileCompleted: z.boolean().nullable()
});

export type AccountSetupStatusJson = z.infer<typeof AccountSetupStatusJsonSchema>;

export function parseAccountSetupStatus(json: JsonObject): AccountSetupStatus {
    const jsonSchema = AccountSetupStatusJsonSchema.parse(json);
    return new AccountSetupStatus({
        consentAcceptance: parseConsentAcceptance(jsonSchema.consentAcceptance),
        passwordChangeRequirement: jsonSchema.passwordChangeRequirement,
        emailVerified: jsonSchema.emailVerified,
        doctorProfileCompleted: jsonSchema.doctorProfileCompleted
    });
}

export function isDoctorProfileSetupRequired(accountSetupStatus: AccountSetupStatus, currentUser: CurrentUser) {
    if(!currentUser.userType.isStaff) {
        return false;
    }
    const staffUser = currentUser as CurrentStaffUser;
    if(!staffUser.sessionRole.type.isDoctor) {
        return false;
    }
    return accountSetupStatus.doctorProfileCompleted !== true;
}

export function isEmailVerificationRequired(accountSetupStatus: AccountSetupStatus) {
    return !accountSetupStatus.emailVerified;
}