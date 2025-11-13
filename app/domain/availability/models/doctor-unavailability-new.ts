import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { TimeValue } from "@/domain/common/models/time-value";
import type { StaffId } from "@/domain/common/types/staff-id";

export type DoctorUnavailabilityNewProps = {
    id: number;
    userId: StaffId;
    reason: string;
    startDate: Date;
    endDate: Date;
    isFullDate: boolean;
    startTime: TimeValue | null;
    endTime: TimeValue | null;
    notes: string | null;
    creator: StaffActor;
    createdAt: Date;
};

export class DoctorUnavailabilityNew {
    public readonly id: number;
    public readonly userId: StaffId;
    public readonly reason: string;
    public readonly startDate: Date;
    public readonly endDate: Date;
    public readonly isFullDate: boolean;
    public readonly startTime: TimeValue | null;
    public readonly endTime: TimeValue | null;
    public readonly notes: string | null;
    public readonly creator: StaffActor;
    public readonly createdAt: Date;

    constructor(props: DoctorUnavailabilityNewProps) {
        this.id = props.id;
        this.userId = props.userId;
        this.reason = props.reason;
        this.startDate = props.startDate;
        this.endDate = props.endDate;
        this.isFullDate = props.isFullDate;
        this.startTime = props.startTime;
        this.endTime = props.endTime;
        this.notes = props.notes;
        this.creator = props.creator;
        this.createdAt = props.createdAt;
    }

    static fromJson(json: JsonObject): DoctorUnavailabilityNew {
        return new DoctorUnavailabilityNew({
            id: json.id,
            userId: json.userId,
            reason: json.reason,
            startDate: new Date(json.startDate),
            endDate: new Date(json.endDate),
            isFullDate: json.isFullDate,
            startTime: json.startTime ? TimeValue.from24Format(json.startTime) : null,
            endTime: json.endTime ? TimeValue.from24Format(json.endTime) : null,
            notes: json.notes,
            creator: StaffActor.fromJson(json.creator),
            createdAt: new Date(json.createdAt),
        });
    }
}
