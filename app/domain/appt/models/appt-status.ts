export class ApptStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static DRAFT = new ApptStatus({ value: "DRAFT", label: "Draft" });
    static TENTATIVE = new ApptStatus({ value: "TENTATIVE", label: "Tentative" });
    static CONFIRMED = new ApptStatus({ value: "CONFIRMED", label: "Confirmed" });
    static COMPLETED = new ApptStatus({ value: "COMPLETED", label: "Completed" });
    static CANCELLED = new ApptStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: ApptStatus[] = [
        ApptStatus.DRAFT,
        ApptStatus.TENTATIVE,
        ApptStatus.CONFIRMED,
        ApptStatus.COMPLETED,
        ApptStatus.CANCELLED
    ];

    static fromValue(value: string): ApptStatus | null {
        if (value === null || value === undefined) return null;
        const status = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as ApptStatus | undefined;
        return status ?? null;
    }

    static requireFromValue(value: string): ApptStatus {
        const status = ApptStatus.fromValue(value);
        if (!status) throw new Error(`Invalid AppointmentStatus value: ${value}`);
        return status;
    }

    toJson(): string {
        return this.value;
    }

    static fromJson(value: string): ApptStatus | null {
        return ApptStatus.fromValue(value);
    }

    get isDraft(): boolean {
        return this.value === ApptStatus.DRAFT.value;
    }

    get isTentative(): boolean {
        return this.value === ApptStatus.TENTATIVE.value;
    }

    // Backward-compatibility alias used in many places (typo existed earlier)
    get isTenative(): boolean {
        return this.isTentative;
    }

    get isConfirmed(): boolean {
        return this.value === ApptStatus.CONFIRMED.value;
    }

    get isCancelled(): boolean {
        return this.value === ApptStatus.CANCELLED.value;
    }

    get isCompleted(): boolean {
        return this.value === ApptStatus.COMPLETED.value;
    }




}