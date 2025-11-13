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
}

export class CurrentStaffUser extends CurrentUser {

    public readonly email: string;
    public readonly firstName: string;
    public readonly lastName: string;
    public readonly profilePictureUrl: string | null = null;
    public readonly sessionRole: StaffSessionRole;
    

    constructor({ id, userType, email, firstName, lastName, profilePictureUrl, sessionRole }: CurrentStaffUserProps) {
        super({ id, userType });
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.profilePictureUrl = profilePictureUrl;
        this.sessionRole = sessionRole;
    }

    static fromJson(json: JsonObject): CurrentStaffUser {
        return new CurrentStaffUser({
            id: json.id,
            userType: UserType.STAFF,
            email: json.email,
            firstName: json.firstName,
            lastName: json.lastName,
            profilePictureUrl: json.profilePictureUrl,
            sessionRole: StaffSessionRole.fromJson(json.sessionRole)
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