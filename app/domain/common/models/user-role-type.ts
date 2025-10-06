import type { JsonObject } from "@/core/types/json";

export class UserRoleType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }


    static ADMIN = new UserRoleType({ value: "ADMIN", label: "Admin" });
    static PATIENT = new UserRoleType({ value: "PATIENT", label: "Patient" });

    static fromValue(value: string): UserRoleType {
        const type = Object.values(this).find(role => role.value === value);
        if (!type) {
            throw new Error(`Invalid UserRoleType value: ${value}`);
        }
        return type;
    }

    static fromJson(json: JsonObject): UserRoleType {
        return new UserRoleType({
            value: json.value,
            label: json.label
        });
    }
}