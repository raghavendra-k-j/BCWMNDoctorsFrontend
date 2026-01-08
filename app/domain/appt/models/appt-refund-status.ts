export class ApptRefundStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PENDING = new ApptRefundStatus({ value: "PENDING", label: "Pending" });
    static PROCESSING = new ApptRefundStatus({ value: "PROCESSING", label: "Processing" });
    static SUCCESS = new ApptRefundStatus({ value: "SUCCESS", label: "Success" });
    static FAILED = new ApptRefundStatus({ value: "FAILED", label: "Failed" });
    static CANCELLED = new ApptRefundStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: ApptRefundStatus[] = [
        ApptRefundStatus.PENDING,
        ApptRefundStatus.PROCESSING,
        ApptRefundStatus.SUCCESS,
        ApptRefundStatus.FAILED,
        ApptRefundStatus.CANCELLED,
    ];

    static fromValue(value: string | null | undefined): ApptRefundStatus | null {
        if (!value) return null;
        const status = this.list.find(s => s.value === value);
        return status ?? null;
    }

    static requireFromValue(value: string): ApptRefundStatus {
        const status = ApptRefundStatus.fromValue(value);
        if (!status) throw new Error(`Invalid appointment refund status: ${value}`);
        return status;
    }


}
