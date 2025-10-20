import type { JsonObject } from "@/core/types/json";
import type { Time } from "@/domain/common/types/time";

export class UpsertDoctorUnavailabilityReq {
    id: number | null;
    doctorId: number;
    startDateTime: Date;
    endDateTime: Date;
    isAvailable: boolean;
    reason: string | null;

    constructor({
        id,
        doctorId,
        startDateTime,
        endDateTime,
        isAvailable,
        reason
    }: {
        id: number | null;
        doctorId: number;
        startDateTime: Date;
        endDateTime: Date;
        isAvailable: boolean;
        reason: string | null;
    }) {
        this.id = id;
        this.doctorId = doctorId;
        this.startDateTime = startDateTime;
        this.endDateTime = endDateTime;
        this.isAvailable = isAvailable;
        this.reason = reason;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            doctorId: this.doctorId,
            startDateTime: this.startDateTime.toISOString(),
            endDateTime: this.endDateTime.toISOString(),
            isAvailable: this.isAvailable,
            reason: this.reason
        };
    }
}