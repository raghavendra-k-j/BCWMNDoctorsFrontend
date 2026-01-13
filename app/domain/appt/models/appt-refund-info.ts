import type { JsonObject } from "@/core/types/json";
import { ApptRefundStatus } from "./appt-refund-status";

export type ApptRefundInfoProps = {
    refundAmount: number;
    status: ApptRefundStatus;
    updatedAt: Date;
};

export class ApptRefundInfo {
    public readonly refundAmount: number;
    public readonly status: ApptRefundStatus;
    public readonly updatedAt: Date;

    constructor(props: ApptRefundInfoProps) {
        this.refundAmount = props.refundAmount;
        this.status = props.status;
        this.updatedAt = props.updatedAt;
    }

    static fromJson(json: JsonObject): ApptRefundInfo {
        return new ApptRefundInfo({
            refundAmount: json.refundAmount,
            status: ApptRefundStatus.requireFromValue(json.status),
            updatedAt: new Date(json.updatedAt),
        });
    }
}
