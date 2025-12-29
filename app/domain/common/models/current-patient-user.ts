import { z } from "zod";
import { ConsentAcceptanceJsonSchema, parseConsentAcceptance } from "./consent-acceptance";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { PasswordChangeRequirement } from "./password-change-requirement";
import { UserType } from "./user-type";

// Zod schema for CurrentPatientUser JSON
export const CurrentPatientUserJsonSchema = z.object({
    patientId: z.coerce.string(),
    name: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    isPhoneVerified: z.boolean(),
    isEmailVerified: z.boolean(),
    consentAcceptance: ConsentAcceptanceJsonSchema,
    passwordChangeRequirement: z.enum(PasswordChangeRequirement),
    accountSetupCompleted: z.boolean(),
    onboardingCompleted: z.boolean(),
});

export type CurrentPatientUserProps = CurrentUserProps & {
    patientId: string;
    name: string;
    profilePictureUrl: string | null;
}

export class CurrentPatientUser extends CurrentUser {
    private readonly _patientId: string;
    public readonly name: string;
    public readonly profilePictureUrl: string | null;

    constructor({ patientId, name, profilePictureUrl, ...parentProps }: CurrentPatientUserProps) {
        super(parentProps);
        this._patientId = patientId;
        this.name = name;
        this.profilePictureUrl = profilePictureUrl;
    }

    static fromJson(json: unknown): CurrentPatientUser {
        const parsed = CurrentPatientUserJsonSchema.parse(json);
        return new CurrentPatientUser({
            patientId: parsed.patientId,
            userType: UserType.PATIENT,
            name: parsed.name,
            email: parsed.email,
            phone: parsed.phone,
            profilePictureUrl: parsed.profilePictureUrl,
            isPhoneVerified: parsed.isPhoneVerified,
            isEmailVerified: parsed.isEmailVerified,
            consentAcceptance: parseConsentAcceptance(parsed.consentAcceptance),
            passwordChangeRequirement: parsed.passwordChangeRequirement,
            accountSetupCompleted: parsed.accountSetupCompleted,
            onboardingCompleted: parsed.onboardingCompleted,
        });
    }

    get userId(): string {
        return this._patientId;
    }

    get patientId(): string {
        return this._patientId;
    }

    get fullName(): string {
        return this.name;
    }

    get identifier(): string {
        return this.phone ?? this.email ?? this._patientId;
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }
}