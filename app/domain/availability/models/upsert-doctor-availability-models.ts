import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { BreakSlot } from "./break-slot";
import { formatLocalDateIso, formatTimeIso } from "@/core/utils/date-fmt";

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

    /** ⭐ BUFFER TIME FIELD */
    bufferTime: number;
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

    /** ⭐ BUFFER TIME FIELD */
    public readonly bufferTime: number;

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
        generateSlotsOnHolidays,
        bufferTime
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

        /** ⭐ ASSIGN BUFFER TIME FIELD */
        this.bufferTime = bufferTime;
    }

    toJson(): JsonObject {


        return {
            doctorAvailabilityId: this.id,
            doctorId: this.userId,
            consultationType: "ONLINE",
            dayOfWeek: this.daysOfWeek.map(d => d.value.toUpperCase()),
            startTime: formatTimeIso(this.startTime),
            endTime: formatTimeIso(this.endTime),
            slotDuration: this.slotDuration,
            breakSlots: this.breakSlots.flatMap(b =>
                b.slots.map(s => ({
                    day: b.dayOfWeek.value.toUpperCase(),
                    start: formatTimeIso(s.startTime),
                    end: formatTimeIso(s.endTime)
                }))
            ),
            bufferTime: this.bufferTime,
            isRecurring: this.isRecurring,
            effectiveFrom: formatLocalDateIso(this.effectiveFrom),
            effectiveTo: formatLocalDateIso(this.effectiveTo),
            generateSlotsOnHolidays: this.generateSlotsOnHolidays,
            isActive: this.isActive
        };
    }

}
