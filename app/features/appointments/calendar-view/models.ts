import type { Time } from "@/domain/common/types/time";

export type PractitionerVmProps = {
    id: number;
    name: string;
    slots: TimeSlotVm[];
}

export class PractitionerVm {
    public readonly id: number;
    public readonly name: string;
    public readonly slots: TimeSlotVm[];

    constructor({ id, name, slots }: PractitionerVmProps) {
        this.id = id;
        this.name = name;
        this.slots = slots;
    }
}

export type ReservationInfoVmProps = {
    patientId: number;
    patientName: string;
}

export class ReservationInfoVm {
    public readonly patientId: number;
    public readonly patientName: string;

    constructor({ patientId, patientName }: ReservationInfoVmProps) {
        this.patientId = patientId;
        this.patientName = patientName;
    }
}

export type UnavailabilityInfoProps = {
    reason: string;
}

export class UnavailabilityInfo {
    public readonly reason: string;

    constructor({ reason }: UnavailabilityInfoProps) {
        this.reason = reason;
    }
}

export class SlotStatus {
    public readonly value: string;
    public readonly label: string;

    private constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static readonly AVAILABLE = new SlotStatus({ value: "available", label: "Available" });
    static readonly RESERVED = new SlotStatus({ value: "reserved", label: "Reserved" })
    static readonly UNAVAILABLE = new SlotStatus({ value: "unavailable", label: "Unavailable" });
}


export type TimeSlotVmProps = {
    startMinutes: number;
    endMinutes: number;
    status: SlotStatus;
    reservationInfo: ReservationInfoVm | null;
    unavailabilityInfo: UnavailabilityInfo | null;
}

export class TimeSlotVm {
    public readonly startMinutes: number;
    public readonly endMinutes: number;
    public readonly status: SlotStatus;
    public readonly reservationInfo: ReservationInfoVm | null;
    public readonly unavailabilityInfo: UnavailabilityInfo | null;

    constructor({ startMinutes, endMinutes, status, reservationInfo, unavailabilityInfo }: TimeSlotVmProps) {
        this.startMinutes = startMinutes;
        this.endMinutes = endMinutes;
        this.status = status;
        this.reservationInfo = reservationInfo;
        this.unavailabilityInfo = unavailabilityInfo;
    }

    get duration() {
        return this.endMinutes - this.startMinutes;
    }

}

export class CalenderViewData {
    practitioners: PractitionerVm[];
    selectedDate: Date;
    startMinutes: number;
    endMinutes: number;
    intervalMinutes: number;

    constructor({
        practitioners,
        selectedDate,
        startMinutes,
        endMinutes,
        intervalMinutes
    }: {
        practitioners: PractitionerVm[];
        selectedDate: Date;
        startMinutes: number;
        endMinutes: number;
        intervalMinutes: number;
    }) {
        this.practitioners = practitioners;
        this.selectedDate = selectedDate;
        this.startMinutes = startMinutes;
        this.endMinutes = endMinutes;
        this.intervalMinutes = intervalMinutes;
    }
}