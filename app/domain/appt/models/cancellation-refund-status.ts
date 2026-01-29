export class CancellationRefundStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static CREATED = new CancellationRefundStatus({ value: "CREATED", label: "Created" });
    static PROCESSING = new CancellationRefundStatus({ value: "PROCESSING", label: "Processing" });
    static COMPLETED = new CancellationRefundStatus({ value: "COMPLETED", label: "Completed" });
    static FAILED = new CancellationRefundStatus({ value: "FAILED", label: "Failed" });
    static INELIGIBLE = new CancellationRefundStatus({ value: "INELIGIBLE", label: "Ineligible" });

    public static readonly list: CancellationRefundStatus[] = [
        CancellationRefundStatus.CREATED,
        CancellationRefundStatus.PROCESSING,
        CancellationRefundStatus.COMPLETED,
        CancellationRefundStatus.FAILED,
        CancellationRefundStatus.INELIGIBLE,
    ];

    static fromValue(value: string | null | undefined): CancellationRefundStatus | null {
        if (!value) return null;
        const status = this.list.find(s => s.value === value);
        return status ?? null;
    }

    static requireFromValue(value: string): CancellationRefundStatus {
        const status = CancellationRefundStatus.fromValue(value);
        if (!status) throw new Error(`Invalid cancellation refund status: ${value}`);
        return status;
    }
}
