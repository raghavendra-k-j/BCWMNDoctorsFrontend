export class AppointmentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static INITIATED = new AppointmentStatus({ value: "INITIATED", label: "Initiated" });
    static CONFIRMED = new AppointmentStatus({ value: "CONFIRMED", label: "Confirmed" });

    public static readonly list: AppointmentStatus[] = [
        AppointmentStatus.INITIATED,
        AppointmentStatus.CONFIRMED
    ];

    static fromValue(value: string): AppointmentStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid AppointmentStatus value: ${value}`);
        }
        return status;
    }
}