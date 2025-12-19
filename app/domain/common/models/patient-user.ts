import type { JsonObject } from "@/core/types/json";
import { CurrentUser } from "./current-user";
import { UserType } from "./user-type";

export type PatientUserProps = {
    id: number;
    userType: UserType;
    name: string;
    email: string | null;
    phone: string | null;
    profilePictureUrl: string | null;
}

export class PatientUser extends CurrentUser {
    public readonly name: string;
    public readonly email: string | null;
    public readonly phone: string | null;
    public readonly profilePictureUrl: string | null;

    constructor({ id, userType, name, email, phone, profilePictureUrl }: PatientUserProps) {
        super({ id, userType });
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.profilePictureUrl = profilePictureUrl;
    }

    static fromJson(json: JsonObject): PatientUser {
        return new PatientUser({
            id: json.id,
            userType: UserType.fromValue(json.userType),
            name: json.name,
            email: json.email ?? null,
            phone: json.phone ?? null,
            profilePictureUrl: json.profilePictureUrl ?? null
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