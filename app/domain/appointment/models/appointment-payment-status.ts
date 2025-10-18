export class AppointmentPaymentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PENDING = new AppointmentPaymentStatus({ value: "PENDING", label: "Pending" });
    static COMPLETED = new AppointmentPaymentStatus({ value: "COMPLETED", label: "Completed" });
    static REFUNDED = new AppointmentPaymentStatus({ value: "REFUNDED", label: "Refunded" });

    public static readonly list: AppointmentPaymentStatus[] = [
        AppointmentPaymentStatus.PENDING,
        AppointmentPaymentStatus.COMPLETED,
        AppointmentPaymentStatus.REFUNDED
    ];

    static fromValue(value: string): AppointmentPaymentStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid AppointmentPaymentStatus value: ${value}`);
        }
        return status;
    }
}