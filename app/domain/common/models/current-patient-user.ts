import { formatFullName } from "@/core/utils/name";
import { z } from "zod";
import { parseConsentAcceptance } from "./consent-acceptance";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { UserType } from "./user-type";

// Zod schema for CurrentPatientUser JSON
export const CurrentPatientUserJsonSchema = z.object({
    userType: z.literal(UserType.PATIENT.value),
    patientId: z.coerce.string(),
    salutation: z.string().nullable().default(null),
    name: z.string(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    isPhoneVerified: z.boolean(),
    isEmailVerified: z.boolean(),
    consentAccepted: z.boolean(),
    accountSetupCompleted: z.boolean(),
});

export type CurrentPatientUserProps = CurrentUserProps & {
    patientId: string;
    salutation: string | null;
    name: string;
    profilePictureUrl: string | null;
}

export class CurrentPatientUser extends CurrentUser {
    private readonly _patientId: string;
    public readonly salutation: string | null;
    public readonly name: string;
    public readonly profilePictureUrl: string | null;

    constructor({ patientId, salutation, name, profilePictureUrl, ...parentProps }: CurrentPatientUserProps) {
        super(parentProps);
        this._patientId = patientId;
        this.salutation = salutation;
        this.name = name;
        this.profilePictureUrl = profilePictureUrl;
    }

    static fromJson(json: unknown): CurrentPatientUser {
        const parsed = CurrentPatientUserJsonSchema.parse(json);
        return new CurrentPatientUser({
            patientId: parsed.patientId,
            userType: UserType.PATIENT,
            salutation: parsed.salutation,
            name: parsed.name,
            email: parsed.email,
            phone: parsed.phone,
            profilePictureUrl: parsed.profilePictureUrl,
            isPhoneVerified: parsed.isPhoneVerified,
            isEmailVerified: parsed.isEmailVerified,
            consentAccepted: parsed.consentAccepted,
            accountSetupCompleted: parsed.accountSetupCompleted,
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

    get fullNameWithSalutation(): string {
        return formatFullName(this.name, null, this.salutation);
    }

    get identifier(): string {
        return this.phone ?? this.email ?? this._patientId;
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }

    copyWith(props: Partial<{ profilePictureUrl: string | null }>): CurrentPatientUser {
        return new CurrentPatientUser({
            patientId: this._patientId,
            userType: this.userType,
            salutation: this.salutation,
            name: this.name,
            email: this.email,
            phone: this.phone,
            profilePictureUrl: props.profilePictureUrl !== undefined ? props.profilePictureUrl : this.profilePictureUrl,
            isPhoneVerified: this.isPhoneVerified,
            isEmailVerified: this.isEmailVerified,
            consentAccepted: this.consentAccepted,
            accountSetupCompleted: this.accountSetupCompleted,
        });
    }
}