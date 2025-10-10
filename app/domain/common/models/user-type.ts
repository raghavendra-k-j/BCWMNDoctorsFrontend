import type { JsonObject } from "@/core/types/json";

export class UserType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static ADMIN = new UserType({ value: "ADMIN", label: "Admin" });
    static PATIENT = new UserType({ value: "PATIENT", label: "Patient" });

    static fromValue(value: string): UserType {
        const type = Object.values(this).find(role => role.value === value);
        if (!type) {
            throw new Error(`Invalid UserRoleType value: ${value}`);
        }
        return type;
    }

    get isAdmin(): boolean {
        return this.value === UserType.ADMIN.value;
    }

    get isPatient(): boolean {
        return this.value === UserType.PATIENT.value;
    }


    static fromJson(json: JsonObject): UserType {
        return new UserType({
            value: json.value,
            label: json.label
        });
    }
}