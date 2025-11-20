export class BloodGroup {

    public readonly value: string;
    public readonly label: string;

    private constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static A = new BloodGroup({ value: "A", label: "A" });
    static B = new BloodGroup({ value: "B", label: "B" });
    static AB = new BloodGroup({ value: "AB", label: "AB" });
    static O = new BloodGroup({ value: "O", label: "O" });

    public static readonly values: BloodGroup[] = [
        BloodGroup.A, BloodGroup.B, BloodGroup.AB, BloodGroup.O
    ];

    private static readonly BY_VALUE = new Map<string, BloodGroup>(
        BloodGroup.values.map(bg => [bg.value, bg])
    );

    private static readonly BY_LABEL = new Map<string, BloodGroup>(
        BloodGroup.values.map(bg => [bg.label, bg])
    );

    static fromValue(value: string): BloodGroup | null {
        if (value == null || value.trim() === "") return null;
        return this.BY_VALUE.get(value) || null;
    }

    static fromLabel(label: string): BloodGroup | null {
        if (label == null || label.trim() === "") return null;
        return this.BY_LABEL.get(label) || null;
    }

    static fromValueOrLabel(any: string): BloodGroup | null {
        if (any == null || any.trim() === "") return null;
        let g = this.fromValue(any);
        return g != null ? g : this.fromLabel(any);
    }

    static requireFromValueOrLabel(any: string): BloodGroup {
        let g = this.fromValueOrLabel(any);
        if (g == null) throw new Error(`Invalid blood group: ${any}`);
        return g;
    }

    toJson(): string {
        return this.value;
    }

    static fromJson(value: string): BloodGroup | null {
        return this.fromValueOrLabel(value);
    }
}