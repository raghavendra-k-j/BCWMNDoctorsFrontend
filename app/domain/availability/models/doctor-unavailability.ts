import type { JsonObject } from "@/core/types/json";
import { AdminActor } from "@/domain/common/models/actor";

export type DoctorUnavailabilityProps = {
    id: number;
    date: Date;
    reason: string;
    creator: AdminActor;
    createdAt: Date;
    updater: AdminActor;
    updatedAt: Date;
};

export class DoctorUnavailability {
    public readonly id: number;
    public readonly date: Date;
    public readonly reason: string;
    public readonly creator: AdminActor;
    public readonly createdAt: Date;
    public readonly updater: AdminActor;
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
            creator: AdminActor.fromJson(json.creator),
            createdAt: new Date(json.createdAt),
            updater: AdminActor.fromJson(json.updater),
            updatedAt: new Date(json.updatedAt),
        });
    }
}