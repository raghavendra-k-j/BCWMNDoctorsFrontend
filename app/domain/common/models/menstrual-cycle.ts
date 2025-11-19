export class MenstrualCycle {

    public readonly value: string;
    public readonly label: string;

    private constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static REGULAR = new MenstrualCycle({ value: "REGULAR", label: "Regular" });
    static IRREGULAR = new MenstrualCycle({ value: "IRREGULAR", label: "Irregular" });
    static MENOPAUSE = new MenstrualCycle({ value: "MENOPAUSE", label: "Menopause" });
    static AMENORRHEA = new MenstrualCycle({ value: "AMENORRHEA", label: "Amenorrhea" });
    static HYSTERECTOMY = new MenstrualCycle({ value: "HYSTERECTOMY", label: "Hysterectomy (Surgical)" });

    public static readonly values: MenstrualCycle[] = [
        MenstrualCycle.REGULAR,
        MenstrualCycle.IRREGULAR,
        MenstrualCycle.MENOPAUSE,
        MenstrualCycle.AMENORRHEA,
        MenstrualCycle.HYSTERECTOMY
    ];

    private static readonly _cycles = new Map<string, MenstrualCycle>(
        MenstrualCycle.values.map(mc => [mc.value, mc])
    );

    static fromValue(value: string): MenstrualCycle {
        const mc = this._cycles.get(value);
        if (!mc) {
            throw new Error(`Invalid MenstrualCycle value: ${value}`);
        }
        return mc;
    }
}