export class TestLocation {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static AT_THIS_HOSPITAL = new TestLocation({ value: "At this hospital", label: "At this hospital" });
    static ANOTHER_LAB_HOSPITAL = new TestLocation({ value: "Another lab / hospital", label: "Another lab / hospital" });

    public static readonly list: TestLocation[] = [
        TestLocation.AT_THIS_HOSPITAL,
        TestLocation.ANOTHER_LAB_HOSPITAL
    ];

    static fromValue(value: string): TestLocation | null {
        if (value === null || value === undefined) return null;
        const location = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as TestLocation | undefined;
        return location ?? null;
    }

    static requireFromValue(value: string): TestLocation {
        const location = TestLocation.fromValue(value);
        if (!location) throw new Error(`Invalid TestLocation value: ${value}`);
        return location;
    }
}
