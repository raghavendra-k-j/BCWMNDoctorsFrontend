import type { JsonObject } from "@/core/types/json";

export type RescheduleReqProps = {
    appointmentId: number;
    slotId: number;
    reason: string | null;
};

export class RescheduleReq {
    public readonly appointmentId: number;
    public readonly slotId: number;
    public readonly reason: string | null;

    constructor(props: RescheduleReqProps) {
        this.appointmentId = props.appointmentId;
        this.slotId = props.slotId;
        this.reason = props.reason;
    }

    toJson(): JsonObject {
        return {
            appointmentId: this.appointmentId,
            slotId: this.slotId,
            reason: this.reason,
        };
    }
}