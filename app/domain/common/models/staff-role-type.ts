/* 
Represents the types of staff roles.
Code Review: COMPLETED
*/
export class StaffRoleType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    public static readonly DOCTOR = new StaffRoleType({ value: "doctor", label: "Doctor" });
    public static readonly STAFF = new StaffRoleType({ value: "admin", label: "Staff" });

    private static readonly _roles = [
        StaffRoleType.STAFF,
        StaffRoleType.DOCTOR,
    ];

    static get values(): StaffRoleType[] {
        return this._roles;
    }

    static fromValue(value: string): StaffRoleType | null {
        const normalizedValue = value.toLowerCase();
        const role = this._roles.find(r => r.value === normalizedValue);
        if (!role) {
            return null;
        }
        return role;
    }

    static requiredFromValue(value: string): StaffRoleType {
        const role = this.fromValue(value);
        if (!role) {
            throw new Error(`Invalid StaffRoleType value: ${value}`);
        }
        return role;
    }

    get isDoctor(): boolean {
        return this.value === StaffRoleType.DOCTOR.value;
    }

    get isStaff(): boolean {
        return this.value === StaffRoleType.STAFF.value;
    }
}