/* 
Represents the types of staff roles.
*/

export class StaffRoleType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    public static readonly DOCTOR = new StaffRoleType({ value: "doctor", label: "Doctor" });
    public static readonly FRONT_DESK = new StaffRoleType({ value: "front_desk", label: "Front Desk" });
    public static readonly ADMIN = new StaffRoleType({ value: "admin", label: "Admin" });

    private static readonly _roles = [
        StaffRoleType.ADMIN,
        StaffRoleType.DOCTOR,
        StaffRoleType.FRONT_DESK,
    ];

    static get allRoles(): StaffRoleType[] {
        return this._roles;
    }

    static fromValue(value: string): StaffRoleType {
        const normalizedValue = value.toLowerCase();
        const role = this._roles.find(r => r.value === normalizedValue);
        if (!role) {
            throw new Error(`Invalid StaffRoleType value: ${value}`);
        }
        return role;
    }

    get isDoctor() {
        return this.value === StaffRoleType.DOCTOR.value;
    }

    get isAdmin() {
        return this.value === StaffRoleType.ADMIN.value;
    }

    get isFrontDesk() {
        return this.value === StaffRoleType.FRONT_DESK.value;
    }

}