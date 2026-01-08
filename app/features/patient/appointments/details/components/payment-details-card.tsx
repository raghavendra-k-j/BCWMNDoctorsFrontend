import { formatDateTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptPaymentStatusBadge, ApptRefundStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import { BadgeCheck, Banknote } from "lucide-react";
import { useAppointmentDetailsStore } from "../store";
import { ApptCard, ApptCardHeader } from "./appt-card";

/** Displays payment information including amount, status, and refund details. */
export function PaymentDetailsCard() {
    const store = useAppointmentDetailsStore();
    const apptDetails = store.apptDetails;
    const t = store.t;

    return (
        <ApptCard>
            <ApptCardHeader
                title={t("labels.paymentInfo", { ns: apptBaseNamespace })}
                icon={Banknote}
                iconBgClass="bg-blue-50"
                iconColorClass="text-blue-600"
            />

            <div className="flex flex-col">
                {apptDetails.paymentInfo ? (
                    <PaidAppointmentInfo />
                ) : (
                    <FreeAppointmentInfo />
                )}
            </div>
        </ApptCard>
    );
}

function FreeAppointmentInfo() {
    const store = useAppointmentDetailsStore();
    const t = store.t;

    return (
        <div className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-full bg-success-50 shrink-0">
                <BadgeCheck className="size-5 text-success-600" />
            </div>
            <div className="flex flex-col">
                <span className="text-base font-semibold text-success-700">
                    {t("labels.freeAppt", { ns: apptBaseNamespace })}
                </span>
                <span className="text-sm text-secondary">
                    {t("messages.noFeeCollected", { ns: apptBaseNamespace })}
                </span>
            </div>
        </div>
    );
}

function PaidAppointmentInfo() {
    const store = useAppointmentDetailsStore();
    const paymentInfo = store.apptDetails.paymentInfo!;

    return (
        <div className="divide-y divide-secondary">
            <PaymentSection />
            {paymentInfo.refundInfo && <RefundSection />}
        </div>
    );
}

function PaymentSection() {
    const store = useAppointmentDetailsStore();
    const paymentInfo = store.apptDetails.paymentInfo!;
    const t = store.t;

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
                <div>
                    <span className="text-secondary">
                        {paymentInfo.status?.value === "SUCCESS" 
                            ? t("labels.paymentDate", { ns: apptBaseNamespace })
                            : t("labels.lastUpdatedAt", { ns: baseNamespace })
                        }:
                    </span>{" "}
                    <span className="text-default font-medium">
                        {formatDateTime(paymentInfo.updatedAt)}
                    </span>
                </div>

                <div>
                     <span className="text-secondary">
                        {t("labels.txnRef", { ns: baseNamespace })}:
                    </span>{" "}
                    <span className="text-default font-mono text-xs">
                        {paymentInfo.apptPaymentId}
                    </span>
                </div>

                {paymentInfo.pgRefId && (
                    <div>
                        <span className="text-secondary">
                            {t("labels.pgRef", { ns: baseNamespace })}:
                        </span>{" "}
                        <span className="text-default font-mono text-xs break-all">
                            {paymentInfo.pgRefId}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

function RefundSection() {
    const store = useAppointmentDetailsStore();
    const refundInfo = store.apptDetails.paymentInfo!.refundInfo!;
    const t = store.t;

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
                <div className="text-sm">
                    <span className="text-secondary">
                        {t("labels.lastUpdatedAt", { ns: baseNamespace })}:
                    </span>{" "}
                    <span className="text-default font-medium">
                        {formatDateTime(refundInfo.updatedAt)}
                    </span>
                </div>
            )}
        </div>
    );
}
