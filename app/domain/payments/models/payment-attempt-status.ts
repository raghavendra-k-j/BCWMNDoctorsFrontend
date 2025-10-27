export class PaymentAttemptStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static INITIATED = new PaymentAttemptStatus({ value: "INITIATED", label: "Initiated" });
    static SUCCESS = new PaymentAttemptStatus({ value: "SUCCESS", label: "Success" });
    static FAILED = new PaymentAttemptStatus({ value: "FAILED", label: "Failed" });
    static CANCELLED = new PaymentAttemptStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: PaymentAttemptStatus[] = [
        PaymentAttemptStatus.INITIATED,
        PaymentAttemptStatus.SUCCESS,
        PaymentAttemptStatus.FAILED,
        PaymentAttemptStatus.CANCELLED
    ];

    static fromValue(value: string): PaymentAttemptStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid PaymentAttemptStatus value: ${value}`);
        }
        return status;
    }
}