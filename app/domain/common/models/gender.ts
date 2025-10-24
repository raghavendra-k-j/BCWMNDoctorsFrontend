export class Gender {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static MALE = new Gender({ value: "male", label: "Male" });
    static FEMALE = new Gender({ value: "female", label: "Female" });
    static OTHER = new Gender({ value: "other", label: "Other" });

    public static readonly values: Gender[] = [
        Gender.MALE, Gender.FEMALE, Gender.OTHER
    ];

    static fromValue(value: string): Gender {
        const gender = Object.values(this).find(g => g.value === value);
        if (!gender) {
            throw new Error(`Invalid Gender value: ${value}`);
        }
        return gender;
    }
}
