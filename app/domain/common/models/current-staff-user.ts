import { formatFullName } from "@/core/utils/name";
import { z } from "zod";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { StaffSessionRole, StaffSessionRoleJsonSchema } from "./staff-session-role";
import { UserType } from "./user-type";

export const CurrentStaffUserJsonSchema = z.object({
    userType: z.literal(UserType.STAFF.value),

    // Fields specific to Staff
    staffId: z.coerce.string(),
    salutation: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    sessionRole: StaffSessionRoleJsonSchema,

    email: z.string().nullable(),
    phone: z.string().nullable(),
    isEmailVerified: z.boolean(),
    isPhoneVerified: z.boolean(),
    consentAccepted: z.boolean(),
    accountSetupCompleted: z.boolean(),
});

type CurrentStaffUserProps = CurrentUserProps & {
    staffId: string;
    salutation: string | null;
    firstName: string;
    lastName: string | null;
    profilePictureUrl: string | null;
    sessionRole: StaffSessionRole;
}

export class CurrentStaffUser extends CurrentUser {
    private readonly _staffId: string;
    public readonly salutation: string | null;
    public readonly firstName: string;
    public readonly lastName: string | null;
    public readonly profilePictureUrl: string | null;
    public readonly sessionRole: StaffSessionRole;

    constructor({ staffId, salutation, firstName, lastName, profilePictureUrl, sessionRole, ...parentProps }: CurrentStaffUserProps) {
        super(parentProps);
        this._staffId = staffId;
        this.salutation = salutation;
        this.firstName = firstName;
        this.lastName = lastName;
        this.profilePictureUrl = profilePictureUrl;
        this.sessionRole = sessionRole;
    }

    static fromJson(json: unknown): CurrentStaffUser {
        const parsed = CurrentStaffUserJsonSchema.parse(json);
        return new CurrentStaffUser({
            staffId: parsed.staffId,
            userType: UserType.STAFF,
            salutation: parsed.salutation,
            email: parsed.email ?? null,
            phone: parsed.phone ?? null,
            firstName: parsed.firstName,
            lastName: parsed.lastName,
            profilePictureUrl: parsed.profilePictureUrl,
            sessionRole: StaffSessionRole.fromJson(parsed.sessionRole),
            isPhoneVerified: parsed.isPhoneVerified,
            isEmailVerified: parsed.isEmailVerified,
            consentAccepted: parsed.consentAccepted,
            accountSetupCompleted: parsed.accountSetupCompleted,
        });
    }

    get userId(): string {
        return this._staffId;
    }

    get staffId(): string {
        return this._staffId;
    }

    get fullName(): string {
        return formatFullName(this.firstName, this.lastName);
    }

    get fullNameWithSalutation(): string {
        return formatFullName(this.firstName, this.lastName, this.salutation);
    }

    get identifier(): string {
        return this.email ?? this._staffId;
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }

    copyWith(props: Partial<{ profilePictureUrl: string | null }>): CurrentStaffUser {
        return new CurrentStaffUser({
            staffId: this._staffId,
            userType: this.userType,
            salutation: this.salutation,
            email: this.email,
            phone: this.phone,
            firstName: this.firstName,
            lastName: this.lastName,
            profilePictureUrl: props.profilePictureUrl !== undefined ? props.profilePictureUrl : this.profilePictureUrl,
            sessionRole: this.sessionRole,
            isPhoneVerified: this.isPhoneVerified,
            isEmailVerified: this.isEmailVerified,
            consentAccepted: this.consentAccepted,
            accountSetupCompleted: this.accountSetupCompleted,
        });
    }
}