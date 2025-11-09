import type { JsonObject } from "@/core/types/json";
import type { StaffId } from "@/domain/common/types/staff-id";
import type { AvailabilityId, BreakSlot, DayOfWeek } from "./availability-models";

export class CreateAvailabilityReq {
    public readonly userId: StaffId;
    public readonly dayOfWeek: DayOfWeek;
    public readonly startTime: string;
    public readonly endTime: string;
    public readonly slotDuration: number;
    public readonly breakSlots: BreakSlot[];
    public readonly isRecurring: boolean;
    public readonly effectiveFrom: string; // YYYY-MM-DD format
    public readonly effectiveTo: string | null; // YYYY-MM-DD format

    constructor({
        userId,
        dayOfWeek,
        startTime,
        endTime,
        slotDuration,
        breakSlots,
        isRecurring,
        effectiveFrom,
        effectiveTo,
    }: {
        userId: StaffId;
        dayOfWeek: DayOfWeek;
        startTime: string;
        endTime: string;
        slotDuration: number;
        breakSlots: BreakSlot[];
        isRecurring: boolean;
        effectiveFrom: string;
        effectiveTo: string | null;
    }) {
        this.userId = userId;
        this.dayOfWeek = dayOfWeek;
        this.startTime = startTime;
        this.endTime = endTime;
        this.slotDuration = slotDuration;
        this.breakSlots = breakSlots;
        this.isRecurring = isRecurring;
        this.effectiveFrom = effectiveFrom;
        this.effectiveTo = effectiveTo;
    }

    toJson(): JsonObject {
        return {
            userId: this.userId,
            dayOfWeek: this.dayOfWeek,
            startTime: this.startTime,
            endTime: this.endTime,
            slotDuration: this.slotDuration,
            breakSlots: this.breakSlots,
            isRecurring: this.isRecurring,
            effectiveFrom: this.effectiveFrom,
            effectiveTo: this.effectiveTo,
        };
    }
}

export class UpdateAvailabilityReq {
    public readonly id: AvailabilityId;
    public readonly userId: StaffId;
    public readonly dayOfWeek: DayOfWeek;
    public readonly startTime: string;
    public readonly endTime: string;
    public readonly slotDuration: number;
    public readonly breakSlots: BreakSlot[];
    public readonly isRecurring: boolean;
    public readonly effectiveFrom: string;
    public readonly effectiveTo: string | null;
    public readonly isActive: boolean;

    constructor({
        id,
        userId,
        dayOfWeek,
        startTime,
        endTime,
        slotDuration,
        breakSlots,
        isRecurring,
        effectiveFrom,
        effectiveTo,
        isActive,
    }: {
        id: AvailabilityId;
        userId: StaffId;
        dayOfWeek: DayOfWeek;
        startTime: string;
        endTime: string;
        slotDuration: number;
        breakSlots: BreakSlot[];
        isRecurring: boolean;
        effectiveFrom: string;
        effectiveTo: string | null;
        isActive: boolean;
    }) {
        this.id = id;
        this.userId = userId;
        this.dayOfWeek = dayOfWeek;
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
            dayOfWeek: this.dayOfWeek,
            startTime: this.startTime,
            endTime: this.endTime,
            slotDuration: this.slotDuration,
            breakSlots: this.breakSlots,
            isRecurring: this.isRecurring,
            effectiveFrom: this.effectiveFrom,
            effectiveTo: this.effectiveTo,
            isActive: this.isActive,
        };
    }
}

export class DeleteAvailabilityReq {
    public readonly id: AvailabilityId;

    constructor({ id }: { id: AvailabilityId }) {
        this.id = id;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
        };
    }
}
