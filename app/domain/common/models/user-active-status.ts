export class UserActiveStatus {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static ACTIVE = new UserActiveStatus({ value: "active", label: "Active" });
    static INACTIVE = new UserActiveStatus({ value: "inactive", label: "Inactive" });

    public static readonly list: UserActiveStatus[] = [
        UserActiveStatus.ACTIVE,
        UserActiveStatus.INACTIVE
    ];

    get isActive(): boolean {
        return this.value === UserActiveStatus.ACTIVE.value;
    }

    get isInactive(): boolean {
        return this.value === UserActiveStatus.INACTIVE.value;
    }



    static fromValue(value: string): UserActiveStatus {
        const status = Object.values(this).find(s => s.value === value);
        if (!status) {
            throw new Error(`Invalid UserActiveStatus value: ${value}`);
        }
        return status;
    }
}