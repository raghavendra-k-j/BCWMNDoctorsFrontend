import type { JsonObject } from "@/core/types/json";
import { ApptPaymentStatus } from "./appt-payment-status";
import { ApptRefundInfo } from "./appt-refund-info";

export type ApptPaymentInfoProps = {
    apptPaymentId: string;
    apptPaymentUid: string;
    apptId: string;
    status: ApptPaymentStatus;
    totalAmount: number;
    pgRefId: string | null;
    updatedAt: Date;
    refundInfo: ApptRefundInfo | null;
};

export class ApptPaymentInfo {
    public readonly apptPaymentId: string;
    public readonly apptPaymentUid: string;
    public readonly apptId: string;
    public readonly status: ApptPaymentStatus;
    public readonly totalAmount: number;
    public readonly pgRefId: string | null;
    public readonly updatedAt: Date;
    public readonly refundInfo: ApptRefundInfo | null;

    constructor(props: ApptPaymentInfoProps) {
        this.apptPaymentId = props.apptPaymentId;
        this.apptPaymentUid = props.apptPaymentUid;
        this.apptId = props.apptId;
        this.status = props.status;
        this.totalAmount = props.totalAmount;
        this.pgRefId = props.pgRefId;
        this.updatedAt = props.updatedAt;
        this.refundInfo = props.refundInfo;
    }

    get pgOrderId() {
        return this.pgRefId;
    }

    static fromJson(json: JsonObject): ApptPaymentInfo {
        return new ApptPaymentInfo({
            apptPaymentId: json.apptPaymentId,
            apptPaymentUid: json.apptPaymentUid,
            apptId: json.apptId,
            status: ApptPaymentStatus.requireFromValue(json.status),
            totalAmount: json.totalAmount,
            pgRefId: json.pgRefId,
            updatedAt: new Date(json.updatedAt as string),
            refundInfo: json.refundInfo ? ApptRefundInfo.fromJson(json.refundInfo) : null,
        });
    }
}