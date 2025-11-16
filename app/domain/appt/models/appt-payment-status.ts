export class ApptPaymentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static INITIATED = new ApptPaymentStatus({ value: "INITIATED", label: "Initiated" });
    static PROCESSING = new ApptPaymentStatus({ value: "PROCESSING", label: "Processing" });
    static SUCCESS = new ApptPaymentStatus({ value: "SUCCESS", label: "Success" });
    static FAILED = new ApptPaymentStatus({ value: "FAILED", label: "Failed" });
    static CANCELLED = new ApptPaymentStatus({ value: "CANCELLED", label: "Cancelled" });

    public static readonly list: ApptPaymentStatus[] = [
        ApptPaymentStatus.INITIATED,
        ApptPaymentStatus.PROCESSING,
        ApptPaymentStatus.SUCCESS,
        ApptPaymentStatus.FAILED,
        ApptPaymentStatus.CANCELLED,
    ];

    static fromValue(value: string): ApptPaymentStatus | null {
        if (value === null || value === undefined) return null;
        const status = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as ApptPaymentStatus | undefined;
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
    get isInitiated(): boolean {
        return this.value === ApptPaymentStatus.INITIATED.value;
    }

    get isProcessing(): boolean {
        return this.value === ApptPaymentStatus.PROCESSING.value;
    }

    get isSuccess(): boolean {
        return this.value === ApptPaymentStatus.SUCCESS.value;
    }

    get isFailed(): boolean {
        return this.value === ApptPaymentStatus.FAILED.value;
    }

    get isCancelled(): boolean {
        return this.value === ApptPaymentStatus.CANCELLED.value;
    }

}