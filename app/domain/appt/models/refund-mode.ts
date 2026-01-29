export class RefundMode {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PG = new RefundMode({ value: "PG", label: "Payment Gateway" });
    static OTHER = new RefundMode({ value: "OTHER", label: "Other" });

    public static readonly list: RefundMode[] = [
        RefundMode.PG,
        RefundMode.OTHER,
    ];

    static fromValue(value: string | null | undefined): RefundMode | null {
        if (!value) return null;
        const mode = this.list.find(s => s.value === value);
        return mode ?? null;
    }

    static requireFromValue(value: string): RefundMode {
        const mode = RefundMode.fromValue(value);
        if (!mode) throw new Error(`Invalid refund mode: ${value}`);
        return mode;
    }
}