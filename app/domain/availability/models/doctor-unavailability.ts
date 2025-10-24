import type { JsonObject } from "@/core/types/json";
import { AdminActor } from "@/domain/common/models/actor";
import { TimeValue } from "@/domain/common/models/time-value";

export type DoctorUnavailabilityProps = {
    id: number;
    doctorId: number;
    startDateTime: Date;
    endDateTime: Date;
    isAvailable: boolean;
    reason: string | null;
    creator: AdminActor;
    createdAt: Date;
    updatedAt: Date;
};

export class DoctorUnavailability {
    public readonly id: number;
    public readonly doctorId: number;
    public readonly startDateTime: Date;
    public readonly endDateTime: Date;
    public readonly isAvailable: boolean;
    public readonly reason: string | null;
    public readonly creator: AdminActor;
    public readonly createdAt: Date;
    public readonly updatedAt: Date;

    constructor(props: DoctorUnavailabilityProps) {
        this.id = props.id;
        this.doctorId = props.doctorId;
        this.startDateTime = props.startDateTime;
        this.endDateTime = props.endDateTime;
        this.isAvailable = props.isAvailable;
        this.reason = props.reason;
        this.creator = props.creator;
        this.createdAt = props.createdAt;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): DoctorUnavailability {
        return new DoctorUnavailability({
            id: json.id,
            doctorId: json.doctorId,
            startDateTime: new Date(json.startDateTime),
            endDateTime: new Date(json.endDateTime),
            isAvailable: json.isAvailable,
            reason: json.reason,
            creator: AdminActor.fromJson(json.creator),
            createdAt: new Date(json.createdAt),
            updatedAt: new Date(json.updatedAt),
        });
    }
}