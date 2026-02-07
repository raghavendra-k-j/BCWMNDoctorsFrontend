export class TestType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static TEST = new TestType({ value: "Test", label: "Test Report" });
    static SCAN = new TestType({ value: "Scan", label: "Scan Report" });
    static OTHER = new TestType({ value: "Other", label: "Other" });

    public static readonly list: TestType[] = [
        TestType.TEST,
        TestType.SCAN,
        TestType.OTHER
    ];

    static fromValue(value: string): TestType | null {
        if (value === null || value === undefined) return null;
        const type = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as TestType | undefined;
        return type ?? null;
    }

    static requireFromValue(value: string): TestType {
        const type = TestType.fromValue(value);
        if (!type) throw new Error(`Invalid TestType value: ${value}`);
        return type;
    }
}
