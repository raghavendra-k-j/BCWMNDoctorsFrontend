export class PaymentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PENDING = new PaymentStatus({ value: "PENDING", label: "Pending" });
    static COMPLETED = new PaymentStatus({ value: "COMPLETED", label: "Completed" });
    static REFUNDED = new PaymentStatus({ value: "REFUNDED", label: "Refunded" });

    public static readonly list: PaymentStatus[] = [
        PaymentStatus.PENDING,
        PaymentStatus.COMPLETED,
        PaymentStatus.REFUNDED
    ];

    static fromValue(value: string): PaymentStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid PaymentStatus value: ${value}`);
        }
        return status;
    }
}