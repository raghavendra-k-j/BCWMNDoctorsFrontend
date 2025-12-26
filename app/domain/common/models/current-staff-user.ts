import { z } from "zod";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { StaffSessionRole, StaffSessionRoleJsonSchema } from "./staff-session-role";
import { UserType } from "./user-type";

// Zod schema for CurrentStaffUser JSON
export const CurrentStaffUserJsonSchema = z.object({
    staffId: z.coerce.string(),
    email: z.string().nullable().optional(),
    phone: z.string().nullable().optional(),
    firstName: z.string(),
    lastName: z.string(),
    profilePictureUrl: z.string().nullable().optional(),
    sessionRole: StaffSessionRoleJsonSchema,
    isPhoneVerified: z.boolean().optional().default(false),
    isEmailVerified: z.boolean().optional().default(false),
    accountSetupCompleted: z.boolean(),
    onboardingCompleted: z.boolean(),
});

type CurrentStaffUserProps = CurrentUserProps & {
    staffId: string;
    firstName: string;
    lastName: string;
    profilePictureUrl: string | null;
    sessionRole: StaffSessionRole;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
}

export class CurrentStaffUser extends CurrentUser {
    private readonly _staffId: string;
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly profilePictureUrl: string | null = null;
    public readonly sessionRole: StaffSessionRole;
    public readonly isPhoneVerified: boolean;
    public readonly isEmailVerified: boolean;


    constructor({ staffId, userType, email, phone, firstName, lastName, profilePictureUrl, sessionRole, isPhoneVerified, isEmailVerified, accountSetupCompleted, onboardingCompleted }: CurrentStaffUserProps) {
        super({ userType, email, phone, accountSetupCompleted, onboardingCompleted });
        this._staffId = staffId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.profilePictureUrl = profilePictureUrl;
        this.sessionRole = sessionRole;
        this.isPhoneVerified = isPhoneVerified;
        this.isEmailVerified = isEmailVerified;
    }

    static fromJson(json: unknown): CurrentStaffUser {
        const parsed = CurrentStaffUserJsonSchema.parse(json);
        return new CurrentStaffUser({
            staffId: parsed.staffId,
            userType: UserType.STAFF,
            email: parsed.email ?? null,
            phone: parsed.phone ?? null,
            firstName: parsed.firstName,
            lastName: parsed.lastName,
            profilePictureUrl: parsed.profilePictureUrl ?? null,
            sessionRole: StaffSessionRole.fromJson(parsed.sessionRole),
            isPhoneVerified: parsed.isPhoneVerified,
            isEmailVerified: parsed.isEmailVerified,
            accountSetupCompleted: parsed.accountSetupCompleted,
            onboardingCompleted: parsed.onboardingCompleted,
        });
    }

    get userId(): string {
        return this._staffId;
    }

    get staffId(): string {
        return this._staffId;
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    get identifier(): string {
        return this.email ?? this._staffId;
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }
}