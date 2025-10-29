/* 
Represents the types of user roles in the system for admin users.
*/

export class AdminRoleType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    public static readonly DOCTOR = new AdminRoleType({ value: "DOCTOR", label: "Doctor" });
    public static readonly FRONT_DESK = new AdminRoleType({ value: "FRONT_DESK", label: "Front Desk" });
    public static readonly ADMIN = new AdminRoleType({ value: "ADMIN", label: "Admin" });

    private static readonly _roles = new Map<string, AdminRoleType>([
        [AdminRoleType.DOCTOR.value, AdminRoleType.DOCTOR],
        [AdminRoleType.FRONT_DESK.value, AdminRoleType.FRONT_DESK],
        [AdminRoleType.ADMIN.value, AdminRoleType.ADMIN],
    ]);

    static fromValue(value: string): AdminRoleType {
        const role = this._roles.get(value);
        if (!role) {
            throw new Error(`Invalid UserRoleType value: ${value}`);
        }
        return role;
    }

    get isDoctor() {
        return this.value === AdminRoleType.DOCTOR.value;
    }

    get isAdmin() {
        return this.value === AdminRoleType.ADMIN.value;
    }

    get isFrontDesk() {
        return this.value === AdminRoleType.FRONT_DESK.value;
    }

}