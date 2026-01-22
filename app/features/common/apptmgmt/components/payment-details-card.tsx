import { formatDateTime } from "@/core/utils/date-fmt";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import type { ApptRefundInfo } from "@/domain/appt/models/appt-refund-info";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptPaymentStatusBadge, ApptRefundStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { BadgeCheck, IndianRupee } from "lucide-react";
import { ApptCard, ApptCardHeader } from "./appt-card";

/**
 * Component that displays information for free appointments.
 * Shows a success badge and message indicating no fee was collected.
 * Code Review: COMPLETED
 */
function FreeApptPaymentView({ actor, t }: { actor?: CurrentUser; t: TFunction }) {
    const isPatient = actor?.isPatient ?? false;
    const messageKey = isPatient ? "messages.freeApptPatient" : "messages.freeApptStaff";
    
    return (
        <div className="p-4 flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-full bg-(--color-emerald-soft) shrink-0">
                <BadgeCheck className="size-5 text-(--color-emerald-on-soft)" />
            </div>
            <div className="flex flex-col">
                <span className="text-base font-semibold text-success-700">
                    {t("labels.freeAppt", { ns: apptBaseNamespace })}
                </span>
                <span className="text-sm text-secondary">
                    {t(messageKey, { ns: apptBaseNamespace })}
                </span>
            </div>
        </div>
    );
}

export interface PaymentDetailsCardProps {
    paymentInfo: ApptPaymentInfo | null;
    isFreeAppointment?: boolean;
    actor?: CurrentUser;
    t: TFunction;
    className?: string;
}

/**
 * Displays payment information including amount, status, and refund details.
 * Used for both admin and patient views.
 * Code Review: COMPLETED
 */
export function PaymentDetailsCard({ 
    paymentInfo, 
    isFreeAppointment = false, 
    actor, 
    t, 
    className 
}: PaymentDetailsCardProps) {
    const renderContent = () => {
        if (isFreeAppointment) {
            return <FreeApptPaymentView actor={actor} t={t} />;
        }
        if (!paymentInfo) {
            throw new Error("Payment info is required for non-free appointments");
        }
        return <PaidAppointmentInfo paymentInfo={paymentInfo} t={t} />;
    };

    return (
        <ApptCard className={className}>
            <ApptCardHeader
                title={t("labels.paymentInfo", { ns: apptBaseNamespace })}
                icon={IndianRupee}
                iconBgClass="bg-(--color-blue-soft)"
                iconColorClass="text-(--color-blue-on-soft)"
            />

            <div className="flex flex-col">
                {renderContent()}
            </div>
        </ApptCard>
    );
}

/**
 * Component for displaying paid appointment payment information.
 * Shows payment section and refund section if applicable.
 */
function PaidAppointmentInfo({ paymentInfo, t }: { paymentInfo: ApptPaymentInfo; t: TFunction }) {
    return (
        <div className="divide-y divide-secondary">
            <PaymentSection paymentInfo={paymentInfo} t={t} />
            {paymentInfo.refundInfo && <RefundSection refundInfo={paymentInfo.refundInfo} t={t} />}
        </div>
    );
}

/**
 * Section displaying the main payment details.
 * Includes amount, status, date, and transaction references.
 */
function PaymentSection({ paymentInfo, t }: { paymentInfo: ApptPaymentInfo; t: TFunction }) {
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

                {paymentInfo.pgOrderId && (
                    <div>
                        <span className="text-secondary">
                            {t("labels.pgRef", { ns: baseNamespace })}:
                        </span>{" "}
                        <span className="text-default font-mono text-xs break-all">
                            {paymentInfo.pgOrderId}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

/**
 * Section displaying refund details if a refund exists.
 * Shows refund amount, status, and last updated date.
 */
function RefundSection({ refundInfo, t }: { refundInfo: ApptRefundInfo; t: TFunction }) {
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