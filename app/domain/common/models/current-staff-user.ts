import type { JsonObject } from "@/core/types/json";
import { CurrentUser, type CurrentUserProps } from "./current-user";
import { StaffSessionRole } from "./staff-session-role";
import { UserType } from "./user-type";


type CurrentStaffUserProps = CurrentUserProps & {
    email: string;
    firstName: string;
    lastName: string;
    profilePictureUrl: string | null;
    sessionRole: StaffSessionRole;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    isSetupCompleted: boolean;
}

export class CurrentStaffUser extends CurrentUser {

    public readonly email: string;
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly profilePictureUrl: string | null = null;
    public readonly sessionRole: StaffSessionRole;
    public readonly isPhoneVerified: boolean;
    public readonly isEmailVerified: boolean;


    constructor({ id, userType, email, firstName, lastName, profilePictureUrl, sessionRole, isPhoneVerified, isEmailVerified, isSetupCompleted }: CurrentStaffUserProps) {
        super({ id, userType, isSetupCompleted });
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.profilePictureUrl = profilePictureUrl;
        this.sessionRole = sessionRole;
        this.isPhoneVerified = isPhoneVerified;
        this.isEmailVerified = isEmailVerified;
    }

    static fromJson(json: JsonObject): CurrentStaffUser {
        return new CurrentStaffUser({
            id: json.id,
            userType: UserType.STAFF,
            email: json.email,
            firstName: json.firstName,
            lastName: json.lastName,
            profilePictureUrl: json.profilePictureUrl,
            sessionRole: StaffSessionRole.fromJson(json.sessionRole),
            isPhoneVerified: json.isPhoneVerified ?? false,
            isEmailVerified: json.isEmailVerified ?? false,
            isSetupCompleted: json.isSetupCompleted ?? false
        });
    }

    get fullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }

    get identifier(): string {
        return this.email;
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }
}