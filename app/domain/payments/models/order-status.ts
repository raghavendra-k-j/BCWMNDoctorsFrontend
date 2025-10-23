export class OrderStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PENDING = new OrderStatus({ value: "PENDING", label: "Pending" });
    static CONFIRMED = new OrderStatus({ value: "CONFIRMED", label: "Confirmed" });
    static CANCELLED = new OrderStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: OrderStatus[] = [
        OrderStatus.PENDING,
        OrderStatus.CONFIRMED,
        OrderStatus.CANCELLED
    ];

    static fromValue(value: string): OrderStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid OrderStatus value: ${value}`);
        }
        return status;
    }
}