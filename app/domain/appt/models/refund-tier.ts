export class RefundTier {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    /**
     * Early cancellation - before the cutoff time.
     * Typically higher refund percentage.
     */
    static EARLY = new RefundTier({ value: "EARLY", label: "Early" });

    /**
     * Late cancellation - after the cutoff time.
     * Typically lower refund percentage.
     */
    static LATE = new RefundTier({ value: "LATE", label: "Late" });

    /**
     * Full refund - for administrative reasons.
     */
    static FULL_REFUND = new RefundTier({ value: "FULL_REFUND", label: "Full Refund" });

    public static readonly list: RefundTier[] = [
        RefundTier.EARLY,
        RefundTier.LATE,
        RefundTier.FULL_REFUND
    ];

    static fromValue(value: string): RefundTier | null {
        if (value === null || value === undefined) return null;
        const tier = RefundTier.list.find(s => s.value === value);
        return tier ?? null;
    }

    static requireFromValue(value: string): RefundTier {
        const tier = RefundTier.fromValue(value);
        if (!tier) throw new Error(`Invalid RefundTier value: ${value}`);
        return tier;
    }
}
