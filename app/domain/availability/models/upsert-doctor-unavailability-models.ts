import type { JsonObject } from "@/core/types/json";
import type { UserId } from "@/domain/common/types/user-id";

export type UpsertDrUnavailabilityReqProps = {
    id: number | null;
    userId: UserId;
    date: Date;
    reason: string | null;
};

export class UpsertDoctorUnavailabilityReq {
    public readonly id: number | null;
    public readonly userId: UserId;
    public readonly date: Date;
    public readonly reason: string | null;

    constructor({
        id,
        userId,
        date,
        reason
    }: UpsertDrUnavailabilityReqProps) {
        this.id = id;
        this.userId = userId;
        this.date = date;
        this.reason = reason;
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            userId: this.userId,
            date: this.date.toISOString(),
            reason: this.reason
        };
    }
}