export class PregnancyStatus {

    public readonly value: string;
    public readonly label: string;

    private constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static PREGNANT = new PregnancyStatus({ value: "PREGNANT", label: "Pregnant" });
    static NOT_PREGNANT = new PregnancyStatus({ value: "NOT_PREGNANT", label: "Not Pregnant" });

    public static readonly values: PregnancyStatus[] = [
        PregnancyStatus.PREGNANT,
        PregnancyStatus.NOT_PREGNANT
    ];

    private static readonly _pregnancyStatuses = new Map<string, PregnancyStatus>(
        PregnancyStatus.values.map(ps => [ps.value, ps])
    );

    static fromValue(value: string): PregnancyStatus {
        const ps = this._pregnancyStatuses.get(value);
        if (!ps) {
            throw new Error(`Invalid PregnancyStatus value: ${value}`);
        }
        return ps;
    }
}