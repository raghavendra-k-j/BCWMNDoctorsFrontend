import { formatDateTime } from "@/core/utils/date-fmt";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import type { ApptRefundInfo } from "@/domain/appt/models/appt-refund-info";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptPaymentStatusBadge, ApptRefundStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";

//#region Payment Amount Section
/**
 * Displays payment amount, date, and transaction references.
 * Only shown for approved and received payment states.
 * Code Review: COMPLETED
 */
export function PaymentAmountSection({ paymentInfo, t }: { paymentInfo: ApptPaymentInfo; t: TFunction }) {
    return (
        <div className="p-4 space-y-3">
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-xs text-secondary tracking-wide block mb-1">
                        {t("labels.totalAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(paymentInfo.totalAmount)}
                    </div>
                </div>
                <ApptPaymentStatusBadge 
                    status={paymentInfo.status} 
                    variant="filled"
                    showIcon 
                    className="font-semibold"
                />
            </div>

            <div className="flex flex-col gap-2 text-sm">
                <PaymentDetailRow
                    label={paymentInfo.status?.value === "SUCCESS" 
                        ? t("labels.paymentDate", { ns: apptBaseNamespace })
                        : t("labels.lastUpdatedAt", { ns: baseNamespace })
                    }
                    value={formatDateTime(paymentInfo.updatedAt)}
                />

                <PaymentDetailRow
                    label={t("labels.txnRef", { ns: baseNamespace })}
                    value={paymentInfo.apptPaymentId}
                    mono
                />

                {paymentInfo.pgOrderId && (
                    <PaymentDetailRow
                        label={t("labels.pgRef", { ns: baseNamespace })}
                        value={paymentInfo.pgOrderId}
                        mono
                        breakAll
                    />
                )}
            </div>
        </div>
    );
}
//#endregion


//#region Payment Detail Row
/**
 * Reusable row component for displaying label-value pairs.
 * Code Review: COMPLETED
 */
export function PaymentDetailRow({ 
    label, 
    value, 
    mono = false,
    breakAll = false
}: { 
    label: string; 
    value: string;
    mono?: boolean;
    breakAll?: boolean;
}) {
    return (
        <div>
            <span className="text-secondary">{label}:</span>{" "}
            <span className={`text-default ${mono ? "font-mono text-xs" : "font-medium"} ${breakAll ? "break-all" : ""}`}>
                {value}
            </span>
        </div>
    );
}
//#endregion


//#region Refund Section
/**
 * Section displaying refund details if a refund exists.
 * Shows refund amount, status, and last updated date.
 * Code Review: COMPLETED
 */
export function RefundSection({ refundInfo, t }: { refundInfo: ApptRefundInfo; t: TFunction }) {
    return (
        <div className="p-4 space-y-3">
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-xs text-secondary tracking-wide block mb-1">
                        {t("labels.refundAmount", { ns: apptBaseNamespace })}
                    </span>
                    <div className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(refundInfo.refundAmount)}
                    </div>
                </div>
                <ApptRefundStatusBadge 
                    status={refundInfo.status}
                    variant="filled"
                    showIcon 
                    className="font-semibold"
                />
            </div>

            {refundInfo.status && refundInfo.status.value !== "SUCCESS" && (
                <PaymentDetailRow
                    label={t("labels.lastUpdatedAt", { ns: baseNamespace })}
                    value={formatDateTime(refundInfo.updatedAt)}
                />
            )}
        </div>
    );
}
//#endregion
