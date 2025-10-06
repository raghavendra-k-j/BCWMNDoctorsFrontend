import { CurrentUser } from "./current-user";
import { UserRoleType } from "./user-role-type";
import type { JsonObject } from "@/core/types/json";

export class PatientUser extends CurrentUser {
    public readonly _fullName: string;

    constructor({ id, userType, fullName }: { id: number; userType: UserRoleType; fullName: string }) {
        super({ id, userType });
        this._fullName = fullName;
    }

    static fromJson(json: JsonObject): PatientUser {
        return new PatientUser({
            id: json.id,
            userType: UserRoleType.fromValue(json.userType),
            fullName: json.fullName
        });
    }

    get fullName(): string {
        return this._fullName;
    }

    get identifier(): string {
        return "patient-" + this.id;
    }

    get profileUrl(): string | null {
        return null;
    }
}