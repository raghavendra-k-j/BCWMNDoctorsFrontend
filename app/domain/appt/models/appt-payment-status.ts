export class ApptPaymentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static INITIATED = new ApptPaymentStatus({ value: "INITIATED", label: "Initiated" });
    static PENDING = new ApptPaymentStatus({ value: "PENDING", label: "Pending" });
    static SUCCESS = new ApptPaymentStatus({ value: "SUCCESS", label: "Success" });
    static FAILED = new ApptPaymentStatus({ value: "FAILED", label: "Failed" });
    static CANCELLED = new ApptPaymentStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: ApptPaymentStatus[] = [
        ApptPaymentStatus.INITIATED,
        ApptPaymentStatus.PENDING,
        ApptPaymentStatus.SUCCESS,
        ApptPaymentStatus.FAILED,
        ApptPaymentStatus.CANCELLED,
    ];

    static fromValue(value: string): ApptPaymentStatus | null {
        if (value === null || value === undefined) return null;
        const status = this.list.find(s => s.value === value);
        return status ?? null;
    }

    static requireFromValue(value: string): ApptPaymentStatus {
        const status = ApptPaymentStatus.fromValue(value);
        if (!status) throw new Error(`Invalid appointment payment status: ${value}`);
        return status;
    }

    toJson(): string {
        return this.value;
    }

    static fromJson(value: string): ApptPaymentStatus | null {
        return ApptPaymentStatus.fromValue(value);
    }
}
