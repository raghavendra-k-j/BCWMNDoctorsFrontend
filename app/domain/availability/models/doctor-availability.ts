import type { JsonObject } from "@/core/types/json";
import { AdminActor } from "@/domain/common/models/actor";
import { DayOfWeek } from "@/domain/common/models/day-of-week";
import { TimeValue } from "@/domain/common/models/time-value";


export class BreakSlotItem {
    public readonly startTime: TimeValue;
    public readonly endTime: TimeValue;
    public readonly label: string;

    constructor({ startTime, endTime, label }: { startTime: TimeValue; endTime: TimeValue; label: string }) {
        this.startTime = startTime;
        this.endTime = endTime;
        this.label = label;
    }

    static fromJson(json: JsonObject): BreakSlotItem {
        return new BreakSlotItem({
            startTime: TimeValue.fromJson(json.startTime),
            endTime: TimeValue.fromJson(json.endTime),
            label: json.label
        });
    }
}

export class BreakSlot {
    public readonly dayOfWeek: DayOfWeek;
    public readonly slots: BreakSlotItem[];

    constructor({ dayOfWeek, slots }: { dayOfWeek: DayOfWeek; slots: BreakSlotItem[] }) {
        this.dayOfWeek = dayOfWeek;
        this.slots = slots;
    }

    static fromJson(json: JsonObject): BreakSlot {
        return new BreakSlot({
            dayOfWeek: DayOfWeek.fromValue(json.dayOfWeek),
            slots: json.slots.map((slot: JsonObject) => BreakSlotItem.fromJson(slot))
        });
    }
}

export type DoctorAvailabilityProps = {
    id: number;
    daysOfWeek: DayOfWeek[];
    startTime: TimeValue;
    endTime: TimeValue;
    slotDuration: number;
    breakSlots: BreakSlot[];
    isRecurring: boolean;
    effectiveFrom: Date;
    effectiveTo: Date;
    isActive: boolean;
    createdAt: Date;
    creator: AdminActor;
    updatedAt: Date;
    updater: AdminActor;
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
    public readonly createdAt: Date;
    public readonly creator: AdminActor;
    public readonly updatedAt: Date;
    public readonly updater: AdminActor;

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
        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
    }

    static fromJson(json: JsonObject): DoctorAvailability {
        return new DoctorAvailability({
            id: json.id,
            daysOfWeek: json.daysOfWeek.map((d: string) => DayOfWeek.fromValue(d)),
            startTime: TimeValue.fromJson(json.startTime),
            endTime: TimeValue.fromJson(json.endTime),
            slotDuration: json.slotDuration,
            breakSlots: json.breakSlots.map((b: JsonObject) => BreakSlot.fromJson(b)),
            isRecurring: json.isRecurring,
            effectiveFrom: new Date(json.effectiveFrom),
            effectiveTo: new Date(json.effectiveTo),
            isActive: json.isActive,
            createdAt: new Date(json.createdAt),
            creator: AdminActor.fromJson(json.creator),
            updatedAt: new Date(json.updatedAt),
            updater: AdminActor.fromJson(json.updater),
        });
    }
}