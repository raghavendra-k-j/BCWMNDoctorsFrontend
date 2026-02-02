export class FacilityType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static CLINIC = new FacilityType({ value: "CLINIC", label: "Clinic" });
    static HOSPITAL = new FacilityType({ value: "HOSPITAL", label: "Hospital" });

    public static readonly list: FacilityType[] = [
        FacilityType.CLINIC,
        FacilityType.HOSPITAL
    ];

    static fromValue(value: string): FacilityType | null {
        if (value === null || value === undefined) return null;
        const type = Object.values(this).find(s => typeof s === 'object' && (s as any).value === value) as FacilityType | undefined;
        return type ?? null;
    }

    static requireFromValue(value: string): FacilityType {
        const type = FacilityType.fromValue(value);
        if (!type) throw new Error(`Invalid FacilityType value: ${value}`);
        return type;
    }

    get isClinic(): boolean {
        return this.value === FacilityType.CLINIC.value;
    }

    get isHospital(): boolean {
        return this.value === FacilityType.HOSPITAL.value;
    }
}