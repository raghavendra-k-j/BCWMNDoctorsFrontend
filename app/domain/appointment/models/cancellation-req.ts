import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";

export type CancellationReqProps = {
    reason: string;
    amount: Amount;
    appointmentId: number;
};

export class CancellationReq {
    public readonly reason: string;
    public readonly amount: Amount;
    public readonly appointmentId: number;

    constructor(props: CancellationReqProps) {
        this.reason = props.reason;
        this.amount = props.amount;
        this.appointmentId = props.appointmentId;
    }

    toJson(): JsonObject {
        return {
            reason: this.reason,
            amount: this.amount.toJson(),
            appointmentId: this.appointmentId,
        };
    }
}