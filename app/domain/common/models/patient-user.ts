import { CurrentUser } from "./current-user";
import { UserType } from "./user-type";
import type { JsonObject } from "@/core/types/json";

export type PatientUserProps = {
    id: number;
    userType: UserType;
    fullName: string;
}

export class PatientUser extends CurrentUser {
    public readonly _fullName: string;

    constructor({ id, userType, fullName }: PatientUserProps) {
        super({ id, userType });
        this._fullName = fullName;
    }

    static fromJson(json: JsonObject): PatientUser {
        return new PatientUser({
            id: json.id,
            userType: UserType.fromValue(json.userType),
            fullName: json.fullName
        });
    }

    get fullName(): string {
        return this._fullName;
    }

    get identifier(): string {
        return this.id.toString();
    }

    get profileUrl(): string | null {
        return null;
    }

    toJson(): JsonObject {
        return {
            ...super.toJson(),
            fullName: this.fullName
        };
    }
}