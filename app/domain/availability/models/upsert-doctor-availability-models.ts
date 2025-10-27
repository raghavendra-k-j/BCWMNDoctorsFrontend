import type { JsonObject } from "@/core/types/json";
import type { UserId } from "@/domain/common/types/user-id";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { BreakSlot } from "./doctor-availability";

export type UpsertDoctorAvailabilityReqProps = {
    id: number | null;
    userId: UserId;
    daysOfWeek: DayOfWeek[];
    startTime: TimeValue;
    endTime: TimeValue;
    slotDuration: number;
    breakSlots: BreakSlot[];
    isRecurring: boolean;
    effectiveFrom: Date;
    effectiveTo: Date;
    isActive: boolean;
};

export class UpsertDoctorAvailabilityReq {
    public readonly id: number | null;
    public readonly userId: UserId;
    public readonly daysOfWeek: DayOfWeek[];
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;
    public readonly slotDuration: number;
    public readonly breakSlots: BreakSlot[];
    public readonly isRecurring: boolean;
    public readonly effectiveFrom: Date;
    public readonly effectiveTo: Date;
    public readonly isActive: boolean;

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
        isActive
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
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            userId: this.userId,
            daysOfWeek: this.daysOfWeek.map(d => d.value),
            startTime: { hours: this.startTime.hours, minutes: this.startTime.minutes },
            endTime: { hours: this.endTime.hours, minutes: this.endTime.minutes },
            slotDuration: this.slotDuration,
            breakSlots: this.breakSlots.map(b => ({
                dayOfWeek: b.dayOfWeek.value,
                slots: b.slots.map(s => ({
                    startTime: { hours: s.startTime.hours, minutes: s.startTime.minutes },
                    endTime: { hours: s.endTime.hours, minutes: s.endTime.minutes },
                    label: s.label
                }))
            })),
            isRecurring: this.isRecurring,
            effectiveFrom: this.effectiveFrom.toISOString().split('T')[0],
            effectiveTo: this.effectiveTo.toISOString().split('T')[0],
            isActive: this.isActive
        };
    }
}
