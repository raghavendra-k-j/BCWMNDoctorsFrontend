import type { JsonObject } from "@/core/types/json";

/* 
Represents the types of users in the system.
- Staff: Any staff belonging to the facility
- Patient: Any registered patient of a facility
*/

export class UserType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    public static readonly STAFF = new UserType({ value: "STAFF", label: "Staff" });
    public static readonly PATIENT = new UserType({ value: "PATIENT", label: "Patient" });

    private static readonly _types = new Map<string, UserType>([
        [UserType.STAFF.value, UserType.STAFF],
        [UserType.PATIENT.value, UserType.PATIENT],
    ]);

    static fromValue(value: string): UserType {
        const type = this._types.get(value);
        if (!type) {
            throw new Error(`Invalid UserType value: ${value}`);
        }
        return type;
    }

    get isStaff(): boolean {
        return this.value === UserType.STAFF.value;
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