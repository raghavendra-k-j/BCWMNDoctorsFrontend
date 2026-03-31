export class ApptRefundPolicyType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static TIME_BASED = new ApptRefundPolicyType({ value: "TIME_BASED", label: "Time Based" });
    static FIXED_PERCENTAGE = new ApptRefundPolicyType({ value: "FIXED_PERCENTAGE", label: "Fixed Percentage" });
    static CUSTOM_FIXED_AMOUNT = new ApptRefundPolicyType({ value: "CUSTOM_FIXED_AMOUNT", label: "Custom Fixed Amount" });

    public static readonly list: ApptRefundPolicyType[] = [
        ApptRefundPolicyType.TIME_BASED,
        ApptRefundPolicyType.FIXED_PERCENTAGE,
        ApptRefundPolicyType.CUSTOM_FIXED_AMOUNT,
    ];

    static fromValue(value: string | null | undefined): ApptRefundPolicyType | null {
        if (value === null || value === undefined) return null;
        return ApptRefundPolicyType.list.find((item) => item.value === value) ?? null;
    }

    static requireFromValue(value: string): ApptRefundPolicyType {
        const item = ApptRefundPolicyType.fromValue(value);
        if (!item) {
            throw new Error(`Invalid ApptRefundPolicyType value: ${value}`);
        }
        return item;
    }
}
