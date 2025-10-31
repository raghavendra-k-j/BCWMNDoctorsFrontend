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

    public static readonly DOCTOR = new StaffRoleType({ value: "DOCTOR", label: "Doctor" });
    public static readonly FRONT_DESK = new StaffRoleType({ value: "FRONT_DESK", label: "Front Desk" });
    public static readonly ADMIN = new StaffRoleType({ value: "ADMIN", label: "Admin" });

    private static readonly _roles = new Map<string, StaffRoleType>([
        [StaffRoleType.DOCTOR.value, StaffRoleType.DOCTOR],
        [StaffRoleType.FRONT_DESK.value, StaffRoleType.FRONT_DESK],
        [StaffRoleType.ADMIN.value, StaffRoleType.ADMIN],
    ]);

    static fromValue(value: string): StaffRoleType {
        const role = this._roles.get(value);
        if (!role) {
            throw new Error(`Invalid UserRoleType value: ${value}`);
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