/*
* Code Review: COMPLETED
*/
export class BranchType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static CLINIC = new BranchType({ value: "CLINIC", label: "Clinic" });
    static HOSPITAL = new BranchType({ value: "HOSPITAL", label: "Hospital" });

    public static readonly list: BranchType[] = [
        BranchType.CLINIC,
        BranchType.HOSPITAL
    ];

    static fromValue(value: string): BranchType | null {
        if (value === null || value === undefined) return null;
        const type = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as BranchType | undefined;
        return type ?? null;
    }

    static requireFromValue(value: string): BranchType {
        const type = BranchType.fromValue(value);
        if (!type) throw new Error(`Invalid BranchType value: ${value}`);
        return type;
    }
}
