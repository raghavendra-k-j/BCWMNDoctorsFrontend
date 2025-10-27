export class DayOfWeek {

    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static MONDAY = new DayOfWeek({ value: "monday", label: "Monday" });
    static TUESDAY = new DayOfWeek({ value: "tuesday", label: "Tuesday" });
    static WEDNESDAY = new DayOfWeek({ value: "wednesday", label: "Wednesday" });
    static THURSDAY = new DayOfWeek({ value: "thursday", label: "Thursday" });
    static FRIDAY = new DayOfWeek({ value: "friday", label: "Friday" });
    static SATURDAY = new DayOfWeek({ value: "saturday", label: "Saturday" });
    static SUNDAY = new DayOfWeek({ value: "sunday", label: "Sunday" });

    public static readonly values: DayOfWeek[] = [
        DayOfWeek.MONDAY, DayOfWeek.TUESDAY, DayOfWeek.WEDNESDAY, DayOfWeek.THURSDAY, DayOfWeek.FRIDAY, DayOfWeek.SATURDAY, DayOfWeek.SUNDAY
    ];

    static fromValue(value: string): DayOfWeek {
        const day = Object.values(this).find(d => d.value === value);
        if (!day) {
            throw new Error(`Invalid DayOfWeek value: ${value}`);
        }
        return day;
    }
}
