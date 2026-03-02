import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";
import { BreakSlot } from "./break-slot";

export type DoctorAvailabilityProps = {
    id: number;
    doctorId: string;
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

    createdAt: Date;
    creator: StaffActor;
    updatedAt: Date;
    updater: StaffActor;
};

export class DoctorAvailability {
    public readonly id: number;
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

    public readonly createdAt: Date;
    public readonly creator: StaffActor;
    public readonly updatedAt: Date;
    public readonly updater: StaffActor;

    get totalBreakDurationInMinutes(): number {
        return this.breakSlots.reduce((total, slot) => total + slot.totalDurationInMinutes, 0);
    }

    constructor(props: DoctorAvailabilityProps) {
        this.id = props.id;
        this.daysOfWeek = props.daysOfWeek;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.slotDuration = props.slotDuration;
        this.breakSlots = props.breakSlots;
        this.isRecurring = props.isRecurring;
        this.effectiveFrom = props.effectiveFrom;
        this.effectiveTo = props.effectiveTo;
        this.isActive = props.isActive;

        /** ⭐ NEW FIELD */
        this.generateSlotsOnHolidays = props.generateSlotsOnHolidays;

        /** ⭐ BUFFER TIME FIELD */
        this.bufferTime = props.bufferTime;

        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
    }

    static fromJson(json: JsonObject): DoctorAvailability {
        return new DoctorAvailability({
            id: json.id,
            doctorId: json.doctorId,

            // SAFE ARRAY HANDLING
            daysOfWeek: DayOfWeek.values.filter(day =>
                (json.dayOfWeek as string[]).some(d => d.toLowerCase() === day.value)
            ),

            startTime: TimeValue.from24Format(json.startTime),
            endTime: TimeValue.from24Format(json.endTime),
            slotDuration: json.slotDuration,

            // SAFE ARRAY HANDLING
            breakSlots: (json.breakSlots ?? []).map((b: JsonObject) =>
                BreakSlot.fromJson(b)
            ).sort((a: BreakSlot, b: BreakSlot) => DayOfWeek.values.indexOf(a.dayOfWeek) - DayOfWeek.values.indexOf(b.dayOfWeek)),

            isRecurring: json.isRecurring,
            effectiveFrom: new Date(json.effectiveFrom),
            effectiveTo: new Date(json.effectiveTo),
            isActive: json.isActive,

            // NEW FIELD
            generateSlotsOnHolidays: json.generateSlotsOnHolidays ?? false,

            // BUFFER TIME FIELD
            bufferTime: json.bufferTime ?? 0,

            createdAt: new Date(json.createdAt),
            creator: StaffActor.fromJson(json.creator),
            updatedAt: new Date(json.updatedAt),
            updater: StaffActor.fromJson(json.updater),
        });
    }

}
