/*
Represents the status of admin users in the system.
- Active: User is active and can access the system
- Inactive: User is inactive and cannot access the system
*/
export class AdminUserStatus {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static ACTIVE = new AdminUserStatus({ value: "active", label: "Active" });
    static INACTIVE = new AdminUserStatus({ value: "inactive", label: "Inactive" });

    public static readonly list: AdminUserStatus[] = [
        AdminUserStatus.ACTIVE,
        AdminUserStatus.INACTIVE
    ];

    get isActive(): boolean {
        return this.value === AdminUserStatus.ACTIVE.value;
    }

    get isInactive(): boolean {
        return this.value === AdminUserStatus.INACTIVE.value;
    }

    static fromValue(value: string): AdminUserStatus {
        const status = Object.values(this).find(s => s.value === value);
        if (!status) {
            throw new Error(`Invalid UserActiveStatus value: ${value}`);
        }
        return status;
    }
}