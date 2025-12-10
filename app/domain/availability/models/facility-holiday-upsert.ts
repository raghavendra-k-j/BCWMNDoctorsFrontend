import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class UpsertFacilityUnavailabilityReq {
    reason: string;
    fromDate: Date;
    toDate: Date;
    isFullDate: boolean;
    startTime: Time | null;
    endTime: Time | null;
    description: string | null;

    constructor({
        
        reason,
        fromDate,
        toDate,
        isFullDate,
        startTime,
        endTime,
        description
    }: {
        
        reason: string;
        toDate: Date;
        fromDate: Date;
        isFullDate: boolean;
        startTime: Time | null;
        endTime: Time | null;
        description: string | null;
    }) {
       
        this.reason = reason;
        this.fromDate = fromDate;
        this.toDate = toDate;
        this.isFullDate = isFullDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.description = description;
    }

    toJson(): JsonObject {
        return {
            
            reason: this.reason,
            fromDate: this.fromDate.toISOString().split('T')[0],
            toDate: this.toDate.toISOString().split('T')[0],
            isFullDate: this.isFullDate,
            startTime: this.startTime ? { hours: this.startTime.hours, minutes: this.startTime.minutes } : null,
            endTime: this.endTime ? { hours: this.endTime.hours, minutes: this.endTime.minutes } : null,
            notes: this.description
        };
    }
}