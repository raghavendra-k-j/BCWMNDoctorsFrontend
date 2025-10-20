import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class UpsertWorkingScheduleTemplateReq {
    id: number | null;
    doctorId: number;
    name: string;
    effectiveFromDate: Date;
    effectiveToDate: Date | null;
    slotDurationMinutes: number;
    bufferBeforeMinutes: number;
    bufferAfterMinutes: number;
    isActive: boolean;
    windows: UpsertWorkingScheduleWindowReq[];

    constructor({
        id,
        doctorId,
        name,
        effectiveFromDate,
        effectiveToDate,
        slotDurationMinutes,
        bufferBeforeMinutes,
        bufferAfterMinutes,
        isActive,
        windows
    }: {
        id: number | null;
        doctorId: number;
        name: string;
        effectiveFromDate: Date;
        effectiveToDate: Date | null;
        slotDurationMinutes: number;
        bufferBeforeMinutes: number;
        bufferAfterMinutes: number;
        isActive: boolean;
        windows: UpsertWorkingScheduleWindowReq[];
    }) {
        this.id = id;
        this.doctorId = doctorId;
        this.name = name;
        this.effectiveFromDate = effectiveFromDate;
        this.effectiveToDate = effectiveToDate;
        this.slotDurationMinutes = slotDurationMinutes;
        this.bufferBeforeMinutes = bufferBeforeMinutes;
        this.bufferAfterMinutes = bufferAfterMinutes;
        this.isActive = isActive;
        this.windows = windows;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            doctorId: this.doctorId,
            name: this.name,
            effectiveFromDate: this.effectiveFromDate.toISOString().split('T')[0],
            effectiveToDate: this.effectiveToDate ? this.effectiveToDate.toISOString().split('T')[0] : null,
            slotDurationMinutes: this.slotDurationMinutes,
            bufferBeforeMinutes: this.bufferBeforeMinutes,
            bufferAfterMinutes: this.bufferAfterMinutes,
            isActive: this.isActive,
            windows: this.windows.map(w => w.toJson())
        };
    }
}

export class UpsertWorkingScheduleWindowReq {
    id: number | null;
    dayOfWeek: number;
    startTime: Time;
    endTime: Time;

    constructor({
        id,
        dayOfWeek,
        startTime,
        endTime
    }: {
        id: number | null;
        dayOfWeek: number;
        startTime: Time;
        endTime: Time;
    }) {
        this.id = id;
        this.dayOfWeek = dayOfWeek;
        this.startTime = startTime;
        this.endTime = endTime;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            dayOfWeek: this.dayOfWeek,
            startTime: { hours: this.startTime.hours, minutes: this.startTime.minutes },
            endTime: { hours: this.endTime.hours, minutes: this.endTime.minutes }
        };
    }
}