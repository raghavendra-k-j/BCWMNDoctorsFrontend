/**
 * Code Review: COMPLETED
*/
export class ApptPaymentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PENDING = new ApptPaymentStatus({ value: "PENDING", label: "Pending" });
    static SUCCESS = new ApptPaymentStatus({ value: "SUCCESS", label: "Success" });
    static CANCELLED = new ApptPaymentStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: ApptPaymentStatus[] = [
        ApptPaymentStatus.PENDING,
        ApptPaymentStatus.SUCCESS,
        ApptPaymentStatus.CANCELLED,
    ];

    get isPending() {
        return this.value === ApptPaymentStatus.PENDING.value;
    }

    get isSuccess() {
        return this.value === ApptPaymentStatus.SUCCESS.value;
    }

    get isCancelled() {
        return this.value === ApptPaymentStatus.CANCELLED.value;
    }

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
}
