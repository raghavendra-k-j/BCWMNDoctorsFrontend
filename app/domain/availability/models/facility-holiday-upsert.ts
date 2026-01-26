import { formatLocalDateIso, formatTimeIso } from "@/core/utils/date-fmt";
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
    facilityId: number;
    branchId: number;
    transId: number;
    holidayId: number;

    constructor({
        reason,
        fromDate,
        toDate,
        isFullDate,
        startTime,
        endTime,
        description,
        facilityId,
        branchId,
        transId,
        holidayId
    }: {
        reason: string;
        toDate: Date;
        fromDate: Date;
        isFullDate: boolean;
        startTime: Time | null;
        endTime: Time | null;
        description: string | null;
        facilityId: number;
        branchId: number;
        transId: number;
        holidayId: number;
    }) {
        this.reason = reason;
        this.fromDate = fromDate;
        this.toDate = toDate;
        this.isFullDate = isFullDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.description = description;
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.transId = transId;
        this.holidayId = holidayId;
    }

    toJson(): JsonObject {
        const json: JsonObject = {
            facilityId:this.facilityId,
            holidayId: this.holidayId,
            holidayDate: formatLocalDateIso(this.fromDate),
            description: this.description,
            recurrenceType: "None", // Defaulting to None as it's not in the UI yet
            fromDate: formatLocalDateIso(this.fromDate),
            toDate: formatLocalDateIso(this.toDate),
            transId: this.transId,
            reason: this.reason,
            fromTime: this.isFullDate ? null : formatTimeIso(this.startTime),
            toTime: this.isFullDate ? null : formatTimeIso(this.endTime)
        };

        if (this.transId !== 0) {
            json.facilityId = this.facilityId;
            json.branchId = this.branchId;
        }

        return json;
    }
}