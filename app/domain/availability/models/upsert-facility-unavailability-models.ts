import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class UpsertFacilityUnavailabilityReq {
    id: number | null;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: Time | null;
    endTime: Time | null;
    notes: string | null;

    constructor({
        id,
        reason,
        startDate,
        endDate,
        isFullDate,
        startTime,
        endTime,
        notes
    }: {
        id: number | null;
        reason: string;
        startDate: Date;
        endDate: Date;
        isFullDate: boolean;
        startTime: Time | null;
        endTime: Time | null;
        notes: string | null;
    }) {
        this.id = id;
        this.reason = reason;
        this.startDate = startDate;
        this.endDate = endDate;
        this.isFullDate = isFullDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.notes = notes;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            reason: this.reason,
            startDate: this.startDate.toISOString().split('T')[0],
            endDate: this.endDate.toISOString().split('T')[0],
            isFullDate: this.isFullDate,
            startTime: this.startTime ? { hours: this.startTime.hours, minutes: this.startTime.minutes } : null,
            endTime: this.endTime ? { hours: this.endTime.hours, minutes: this.endTime.minutes } : null,
            notes: this.notes
        };
    }
}