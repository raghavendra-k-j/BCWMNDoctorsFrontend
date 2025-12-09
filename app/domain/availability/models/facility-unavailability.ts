import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";

export type FacilityUnavailabilityProps = {
    holidayId: number;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: TimeValue | null;
    endTime: TimeValue | null;
    creator: StaffActor;
    createdAt: Date;
    notes: string | null;
};

export class FacilityUnavailability {
    public readonly holidayId: number;
    public readonly reason: string;
    public readonly startDate: Date;
    public readonly endDate: Date;
    public readonly isFullDate: boolean;
    public readonly startTime: TimeValue | null;
    public readonly endTime: TimeValue | null;
    public readonly creator: StaffActor;
    public readonly createdAt: Date;
    public readonly notes: string | null;

    constructor(props: FacilityUnavailabilityProps) {
        this.holidayId = props.holidayId;
        this.reason = props.reason;
        this.startDate = props.startDate;
        this.endDate = props.endDate;
        this.isFullDate = props.isFullDate;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.creator = props.creator;
        this.createdAt = props.createdAt;
        this.notes = props.notes;
    }

    static fromJson(json: JsonObject): FacilityUnavailability {
        return new FacilityUnavailability({
            holidayId: json.holidayId,
            reason: json.reason,
            startDate: new Date(json.startDate),
            endDate: new Date(json.endDate),
            isFullDate: json.isFullDate,
            startTime: json.startTime ? TimeValue.from24Format(json.startTime) : null,
            endTime: json.endTime ? TimeValue.from24Format(json.endTime) : null,
            creator: StaffActor.fromJson(json.creator),
            createdAt: new Date(json.createdAt),
            notes: json.notes,
        });
    }
}