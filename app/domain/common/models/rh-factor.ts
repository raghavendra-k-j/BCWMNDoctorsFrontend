export class RhFactor {

    public readonly value: string;
    public readonly label: string;

    private constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static POSITIVE = new RhFactor({ value: "RH+", label: "+" });
    static NEGATIVE = new RhFactor({ value: "RH-", label: "-" });

    public static readonly values: RhFactor[] = [
        RhFactor.POSITIVE,
        RhFactor.NEGATIVE
    ];

    private static readonly _rhFactors = new Map<string, RhFactor>(
        RhFactor.values.map(rf => [rf.value, rf])
    );

    static fromValue(value: string): RhFactor {
        const rf = this._rhFactors.get(value);
        if (!rf) {
            throw new Error(`Invalid RhFactor value: ${value}`);
        }
        return rf;
    }
}