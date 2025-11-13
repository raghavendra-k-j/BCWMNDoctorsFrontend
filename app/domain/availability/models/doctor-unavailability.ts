import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";

export type DoctorUnavailabilityProps = {
    id: number;
    date: Date;
    reason: string;
    creator: StaffActor;
    createdAt: Date;
    updater: StaffActor;
    updatedAt: Date;
};

export class DoctorUnavailability {
    public readonly id: number;
    public readonly date: Date;
    public readonly reason: string;
    public readonly creator: StaffActor;
    public readonly createdAt: Date;
    public readonly updater: StaffActor;
    public readonly updatedAt: Date;

    constructor(props: DoctorUnavailabilityProps) {
        this.id = props.id;
        this.date = props.date;
        this.reason = props.reason;
        this.creator = props.creator;
        this.createdAt = props.createdAt;
        this.updater = props.updater;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): DoctorUnavailability {
        return new DoctorUnavailability({
            id: json.id,
            date: new Date(json.date),
            reason: json.reason,
            creator: StaffActor.fromJson(json.creator),
            createdAt: new Date(json.createdAt),
            updater: StaffActor.fromJson(json.updater),
            updatedAt: new Date(json.updatedAt),
        });
    }
}