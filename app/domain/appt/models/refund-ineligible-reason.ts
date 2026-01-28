export class RefundIneligibleReason {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static BELOW_MIN_AMOUNT = new RefundIneligibleReason({ value: "BELOW_MIN_AMOUNT", label: "Below Minimum Refund Amount" });

    public static readonly list: RefundIneligibleReason[] = [
        RefundIneligibleReason.BELOW_MIN_AMOUNT,
    ];

    static fromValue(value: string | null | undefined): RefundIneligibleReason | null {
        if (!value) return null;
        const reason = this.list.find(s => s.value === value);
        return reason ?? null;
    }

    static requireFromValue(value: string): RefundIneligibleReason {
        const reason = RefundIneligibleReason.fromValue(value);
        if (!reason) throw new Error(`Invalid refund ineligible reason: ${value}`);
        return reason;
    }
}