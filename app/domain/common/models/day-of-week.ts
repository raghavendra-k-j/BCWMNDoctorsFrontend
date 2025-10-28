export class DayOfWeek {
    public readonly value: string;
    public readonly label: string;
    public readonly shortLabel: string;

    constructor({ value, label, shortLabel }: { value: string; label: string; shortLabel: string }) {
        this.value = value;
        this.label = label;
        this.shortLabel = shortLabel;
    }

    static MONDAY = new DayOfWeek({ value: "monday", label: "Monday", shortLabel: "Mon" });
    static TUESDAY = new DayOfWeek({ value: "tuesday", label: "Tuesday", shortLabel: "Tue" });
    static WEDNESDAY = new DayOfWeek({ value: "wednesday", label: "Wednesday", shortLabel: "Wed" });
    static THURSDAY = new DayOfWeek({ value: "thursday", label: "Thursday", shortLabel: "Thu" });
    static FRIDAY = new DayOfWeek({ value: "friday", label: "Friday", shortLabel: "Fri" });
    static SATURDAY = new DayOfWeek({ value: "saturday", label: "Saturday", shortLabel: "Sat" });
    static SUNDAY = new DayOfWeek({ value: "sunday", label: "Sunday", shortLabel: "Sun" });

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
