import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { BreakSlot } from "./break-slot";

export type UpsertDoctorAvailabilityReqProps = {
    id: number | null;
    userId: StaffId;
    daysOfWeek: DayOfWeek[];
    startTime: TimeValue;
    endTime: TimeValue;
    slotDuration: number;
    breakSlots: BreakSlot[];
    isRecurring: boolean;
    effectiveFrom: Date;
    effectiveTo: Date;
    isActive: boolean;

    /** ⭐ NEW FIELD */
    generateSlotsOnHolidays: boolean;
};

export class UpsertDoctorAvailabilityReq {
    public readonly id: number | null;
    public readonly userId: StaffId;
    public readonly daysOfWeek: DayOfWeek[];
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;
    public readonly slotDuration: number;
    public readonly breakSlots: BreakSlot[];
    public readonly isRecurring: boolean;
    public readonly effectiveFrom: Date;
    public readonly effectiveTo: Date;
    public readonly isActive: boolean;

    /** ⭐ NEW FIELD */
    public readonly generateSlotsOnHolidays: boolean;

    constructor({
        id,
        userId,
        daysOfWeek,
        startTime,
        endTime,
        slotDuration,
        breakSlots,
        isRecurring,
        effectiveFrom,
        effectiveTo,
        isActive,
        generateSlotsOnHolidays
    }: UpsertDoctorAvailabilityReqProps) {
        this.id = id;
        this.userId = userId;
        this.daysOfWeek = daysOfWeek;
        this.startTime = startTime;
        this.endTime = endTime;
        this.slotDuration = slotDuration;
        this.breakSlots = breakSlots;
        this.isRecurring = isRecurring;
        this.effectiveFrom = effectiveFrom;
        this.effectiveTo = effectiveTo;
        this.isActive = isActive;

        /** ⭐ ASSIGN NEW FIELD */
        this.generateSlotsOnHolidays = generateSlotsOnHolidays;
    }

    toJson(): JsonObject {
    return {
        doctorAvailabilityId: this.id,
        doctorId: this.userId,
        consultationType: "ONLINE",
        dayOfWeek: this.daysOfWeek.map(d => d.value.toUpperCase()),
        startTime: `${this.startTime.hours}:${String(this.startTime.minutes).padStart(2, '0')}`,
        endTime: `${this.endTime.hours}:${String(this.endTime.minutes).padStart(2, '0')}`,
        slotDuration: this.slotDuration,
        breakSlots: this.breakSlots.flatMap(b =>
            b.slots.map(s => ({
                day: b.dayOfWeek.value.toUpperCase(),
                start: `${s.startTime.hours}:${String(s.startTime.minutes).padStart(2, '0')}`,
                end: `${s.endTime.hours}:${String(s.endTime.minutes).padStart(2, '0')}`
            }))
        ),
        bufferTime: 0,
        isRecurring: this.isRecurring,
        effectiveFrom: this.effectiveFrom.toISOString().split('T')[0],
        effectiveTo: this.effectiveTo.toISOString().split('T')[0],
        generateSlotsOnHolidays: this.generateSlotsOnHolidays,
        isActive: this.isActive
    };
}

}
