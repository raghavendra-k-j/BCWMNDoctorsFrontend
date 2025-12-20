import type { JsonObject } from "@/core/types/json";
import { CurrentUser } from "./current-user";
import { UserType } from "./user-type";

export type CurrentPatientUserProps = {
    id: number;
    userType: UserType;
    name: string;
    email: string | null;
    phone: string | null;
    profilePictureUrl: string | null;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    isSetupCompleted: boolean;
}

export class CurrentPatientUser extends CurrentUser {
    public readonly name: string;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly profilePictureUrl: string | null;
    public readonly isPhoneVerified: boolean;
    public readonly isEmailVerified: boolean;

    constructor({ id, userType, name, email, phone, profilePictureUrl, isPhoneVerified, isEmailVerified, isSetupCompleted }: CurrentPatientUserProps) {
        super({ id, userType, isSetupCompleted });
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.profilePictureUrl = profilePictureUrl;
        this.isPhoneVerified = isPhoneVerified;
        this.isEmailVerified = isEmailVerified;
    }

    static fromJson(json: JsonObject): CurrentPatientUser {
        return new CurrentPatientUser({
            id: json.id,
            userType: UserType.fromValue(json.userType),
            name: json.name,
            email: json.email ?? null,
            phone: json.phone ?? null,
            profilePictureUrl: json.profilePictureUrl ?? null,
            isPhoneVerified: json.isPhoneVerified ?? false,
            isEmailVerified: json.isEmailVerified ?? false,
            isSetupCompleted: json.isSetupCompleted ?? false
        });
    }

    get fullName(): string {
        return this.name;
    }

    get identifier(): string {
        return this.email ?? this.id.toString();
    }

    get profileUrl(): string | null {
        return this.profilePictureUrl;
    }
}