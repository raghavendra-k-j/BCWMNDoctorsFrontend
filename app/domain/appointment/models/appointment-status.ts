export class AppointmentStatus {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static TENTATIVE = new AppointmentStatus({ value: "TENTATIVE", label: "Tentative" });
    static CONFIRMED = new AppointmentStatus({ value: "CONFIRMED", label: "Confirmed" });
    static CANCELLED = new AppointmentStatus({ value: "CANCELLED", label: "Cancelled" });
    static COMPLETED = new AppointmentStatus({ value: "COMPLETED", label: "Completed" });

    public static readonly list: AppointmentStatus[] = [
        AppointmentStatus.TENTATIVE,
        AppointmentStatus.CONFIRMED,
        AppointmentStatus.CANCELLED,
        AppointmentStatus.COMPLETED
    ];

    static fromValue(value: string): AppointmentStatus {
        const status = Object.values(this).find(status => status.value === value);
        if (!status) {
            throw new Error(`Invalid AppointmentStatus value: ${value}`);
        }
        return status;
    }

    get isTenative(): boolean {
        return this.value === AppointmentStatus.TENTATIVE.value;
    }

    get isConfirmed(): boolean {
        return this.value === AppointmentStatus.CONFIRMED.value;
    }

    get isCancelled(): boolean {
        return this.value === AppointmentStatus.CANCELLED.value;
    }

    get isCompleted(): boolean {
        return this.value === AppointmentStatus.COMPLETED.value;
    }




}