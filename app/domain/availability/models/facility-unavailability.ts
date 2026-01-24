import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";
import { th } from "date-fns/locale";

export type FacilityUnavailabilityProps = {
    transId: number;
    holidayId: number;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: TimeValue | null;
    endTime: TimeValue | null;
    description: string | null;
};

export class FacilityUnavailability {
    public readonly transId: number;
    public readonly holidayId: number;
    public readonly reason: string;
    public readonly startDate: Date;
    public readonly endDate: Date;
    public readonly isFullDate: boolean;
    public readonly startTime: TimeValue | null;
    public readonly endTime: TimeValue | null;
    public readonly description: string | null;
    constructor(props: FacilityUnavailabilityProps) {
        this.transId = props.transId;
        this.holidayId = props.holidayId;
        this.reason = props.reason;
        this.startDate = props.startDate;
        this.endDate = props.endDate;
        this.isFullDate = props.isFullDate;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.description = props.description;
    }

    static fromJson(json: JsonObject): FacilityUnavailability {
        const transId = json.transId ?? json.holidayId ?? 0;
        const holidayId = json.holidayId ?? json.transId ?? 0;

        return new FacilityUnavailability({
            transId: transId,
            holidayId: holidayId,

            reason: json.reason ?? "",

            startDate: new Date(json.fromDate),
            endDate: new Date(json.toDate),

            isFullDate: json.fullDay ?? true,

            startTime: json.fromTime ? TimeValue.from24Format(json.fromTime) : null,
            endTime: json.toTime ? TimeValue.from24Format(json.toTime) : null,

            description: json.description ?? null,
        });
    }

}