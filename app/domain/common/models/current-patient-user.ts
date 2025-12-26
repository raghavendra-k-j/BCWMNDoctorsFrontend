import { z } from "zod";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { UserType } from "./user-type";

// Zod schema for CurrentPatientUser JSON
export const CurrentPatientUserJsonSchema = z.object({
    patientId: z.coerce.string(),
    userType: z.string(),
    name: z.string(),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    profilePictureUrl: z.string().nullable().optional(),
    isPhoneVerified: z.boolean().optional().default(false),
    isEmailVerified: z.boolean().optional().default(false),
    accountSetupCompleted: z.boolean(),
    onboardingCompleted: z.boolean(),
});

export type CurrentPatientUserProps = CurrentUserProps & {
    patientId: string;
    name: string;
    profilePictureUrl: string | null;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
}

export class CurrentPatientUser extends CurrentUser {
    private readonly _patientId: string;
    public readonly name: string;
    public readonly profilePictureUrl: string | null;
    public readonly isPhoneVerified: boolean;
    public readonly isEmailVerified: boolean;

    constructor({ patientId, userType, name, email, phone, profilePictureUrl, isPhoneVerified, isEmailVerified, accountSetupCompleted, onboardingCompleted }: CurrentPatientUserProps) {
        super({ userType, email, phone, accountSetupCompleted, onboardingCompleted });
        this._patientId = patientId;
        this.name = name;
        this.profilePictureUrl = profilePictureUrl;
        this.isPhoneVerified = isPhoneVerified;
        this.isEmailVerified = isEmailVerified;
    }

    static fromJson(json: unknown): CurrentPatientUser {
        const parsed = CurrentPatientUserJsonSchema.parse(json);
        return new CurrentPatientUser({
            patientId: parsed.patientId,
            userType: UserType.requireFromValue(parsed.userType),
            name: parsed.name,
            email: parsed.email ?? null,
            phone: parsed.phone ?? null,
            profilePictureUrl: parsed.profilePictureUrl ?? null,
            isPhoneVerified: parsed.isPhoneVerified,
            isEmailVerified: parsed.isEmailVerified,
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