export class ActiveStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static ACTIVE = new ActiveStatus({ value: "ACTIVE", label: "Active" });
    static INACTIVE = new ActiveStatus({ value: "INACTIVE", label: "Inactive" });

    public static readonly list: ActiveStatus[] = [
        ActiveStatus.ACTIVE,
        ActiveStatus.INACTIVE
    ];

    static fromValue(value: string): ActiveStatus | null {
        if (value === null || value === undefined) return null;
        const status = Object.values(this).find(
            s => typeof s === "object" && (s as any).value === value
        ) as ActiveStatus | undefined;
        return status ?? null;
    }

    static requireFromValue(value: string): ActiveStatus {
        const status = ActiveStatus.fromValue(value);
        if (!status) throw new Error(`Invalid ActiveStatus value: ${value}`);
        return status;
    }

    toJson(): string {
        return this.value;
    }

    static fromJson(value: string): ActiveStatus | null {
        return ActiveStatus.fromValue(value);
    }

    get isActive(): boolean {
        return this.value === ActiveStatus.ACTIVE.value;
    }

    get isInactive(): boolean {
        return this.value === ActiveStatus.INACTIVE.value;
    }
}
