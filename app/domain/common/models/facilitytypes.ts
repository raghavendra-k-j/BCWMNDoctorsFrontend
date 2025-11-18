export class FacilityType {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static CLINIC = new FacilityType({ value: "clinic", label: "Clinic" });
    static HOSPITAL = new FacilityType({ value: "hospital", label: "Hospital" });

    public static readonly values: FacilityType[] = [
        FacilityType.CLINIC,
        FacilityType.HOSPITAL
    ];

    private static readonly _types = new Map<string, FacilityType>([
        [FacilityType.CLINIC.value, FacilityType.CLINIC],
        [FacilityType.HOSPITAL.value, FacilityType.HOSPITAL],
    ]);

    static fromValue(value: string): FacilityType {
        const type = this._types.get(value);
        if (!type) {
            throw new Error(`Invalid FacilityType value: ${value}`);
        }
        return type;
    }
}
