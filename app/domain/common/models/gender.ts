export class Gender {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static MALE = new Gender({ value: "MALE", label: "Male" });
    static FEMALE = new Gender({ value: "FEMALE", label: "Female" });
    static OTHER = new Gender({ value: "OTHER", label: "Other" });

    public static readonly values: Gender[] = [
        Gender.MALE, Gender.FEMALE, Gender.OTHER
    ];

    private static readonly _genders = new Map<string, Gender>([
        [Gender.MALE.value, Gender.MALE],
        [Gender.FEMALE.value, Gender.FEMALE],
        [Gender.OTHER.value, Gender.OTHER],
    ]);

    static fromValue(value: string): Gender {
        const gender = this._genders.get(value);
        if (!gender) {
            throw new Error(`Invalid Gender value: ${value}`);
        }
        return gender;
    }
}
