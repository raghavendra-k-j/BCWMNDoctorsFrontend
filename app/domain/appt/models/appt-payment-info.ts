import type { JsonObject } from "@/core/types/json";
import { ApptPaymentStatus } from "./appt-payment-status";

export type ApptPaymentInfoProps = {
    apptPaymentId: string;
    apptPaymentUid: string;
    apptId: string;
    status: ApptPaymentStatus;
    totalAmount: number;
    pgRefId: string | null;
};

export class ApptPaymentInfo {
    public readonly apptPaymentId: string;
    public readonly apptPaymentUid: string;
    public readonly apptId: string;
    public readonly status: ApptPaymentStatus;
    public readonly totalAmount: number;
    public readonly pgRefId: string | null;

    constructor(props: ApptPaymentInfoProps) {
        this.apptPaymentId = props.apptPaymentId;
        this.apptPaymentUid = props.apptPaymentUid;
        this.apptId = props.apptId;
        this.status = props.status;
        this.totalAmount = props.totalAmount;
        this.pgRefId = props.pgRefId;
    }

    static fromJson(json: JsonObject): ApptPaymentInfo {
        return new ApptPaymentInfo({
            apptPaymentId: json.apptPaymentId,
            apptPaymentUid: json.apptPaymentUid,
            apptId: json.apptId,
            status: ApptPaymentStatus.requireFromValue(json.status),
            totalAmount: json.totalAmount,
            pgRefId: json.pgRefId,
        });
    }

    toJson(): JsonObject {
        return {
            apptPaymentId: this.apptPaymentId,
            apptPaymentUid: this.apptPaymentUid,
            apptId: this.apptId,
            status: this.status.toJson(),
            totalAmount: this.totalAmount,
            pgRefId: this.pgRefId,
        };
    }
}