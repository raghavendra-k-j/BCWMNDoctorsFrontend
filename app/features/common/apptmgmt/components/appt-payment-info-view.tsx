import { formatDate, formatDateTime } from "@/core/utils/date-fmt";
import { ApptComputedPaymentStatus, ApptComputedPaymentStatusCategory } from "@/domain/appt/models/appt-common-types";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import type { ApptRefundInfo } from "@/domain/appt/models/appt-refund-info";
import { CancellationRefundStatus } from "@/domain/appt/models/cancellation-refund-status";
import { reconcileApptPayment } from "@/domain/appt/services/apptmgmt-service";
import type { UserType } from "@/domain/common/models/user-type";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptRefundStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import dayjs from "dayjs";
import type { TFunction } from "i18next";
import { CheckCircle, Clock, IndianRupee, Loader2, RefreshCw, RotateCcw, XCircle, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ApptCard, ApptCardHeader } from "./appt-card";

export type ApptPaymentInfoViewProps = {
    apptId: string;
    computedPaymentStatus: ApptComputedPaymentStatus;
    computedPaymentStatusCategory: ApptComputedPaymentStatusCategory;
    paymentInfo: ApptPaymentInfo | null;
    actorType: UserType;
    onPaymentReconciled?: () => void;
    t: TFunction;
    className?: string;
}


export function ApptPaymentInfoView({
    apptId,
    computedPaymentStatus,
    computedPaymentStatusCategory,
    paymentInfo,
    actorType,
    onPaymentReconciled,
    t,
    className
}: ApptPaymentInfoViewProps) {
    return (
        <ApptCard className={className}>
            {/* Header */}
            <ApptCardHeader
                title={t("labels.paymentInfo", { ns: apptBaseNamespace })}
                icon={IndianRupee}
                iconBgClass="bg-(--color-blue-soft)"
                iconColorClass="text-(--color-blue-on-soft)"
            />

            {/* Free Appointment */}
            {computedPaymentStatusCategory === ApptComputedPaymentStatusCategory.FREE && (
                <FreeApptPaymentInfoView
                    t={t}
                    actorType={actorType}
                />
            )}

            {/* Paid Appointment */}
            {computedPaymentStatusCategory !== ApptComputedPaymentStatusCategory.FREE && (
                <PaidApptPaymentInfoView
                    apptId={apptId}
                    computedPaymentStatus={computedPaymentStatus}
                    paymentInfo={paymentInfo!}
                    actorType={actorType}
                    onPaymentReconciled={onPaymentReconciled}
                    t={t}
                />
            )}
        </ApptCard>
    );
}

// Code Review: COMPLETED
function FreeApptPaymentInfoView({ t, actorType }: { t: TFunction; actorType: UserType }) {
    return (
        <div className="px-4 py-3">
            <div className="flex flex-col gap-1">
                <span className="text-base font-semibold text-success">
                    {t("labels.freeAppt", { ns: apptBaseNamespace })}
                </span>
                <span className="text-sm text-secondary">
                    {actorType.isPatient
                        ? t("messages.freeApptPatient", { ns: apptBaseNamespace })
                        : t("messages.freeApptStaff", { ns: apptBaseNamespace })
                    }
                </span>
            </div>
        </div>
    );
}

// Code Review: COMPLETED
type PaidApptPaymentInfoViewProps = {
    apptId: string;
    computedPaymentStatus: ApptComputedPaymentStatus;
    paymentInfo: ApptPaymentInfo;
    actorType: UserType;
    onPaymentReconciled?: () => void;
    t: TFunction;
}

function PaidApptPaymentInfoView({
    apptId,
    computedPaymentStatus,
    paymentInfo,
    actorType,
    onPaymentReconciled,
    t
}: PaidApptPaymentInfoViewProps) {
    const totalAmount = paymentInfo.totalAmount;
    const badgeConfig = getPaymentStatusBadgeConfig(computedPaymentStatus);
    const hasRefund = !!paymentInfo?.refundInfo;
    
    // Status Logic
    const statusMessage = getStatusMessage(computedPaymentStatus, actorType.isPatient, hasRefund, t);
    const showLegacyRefundMsg = shouldShowRefundMessage(computedPaymentStatus) && !hasRefund;
    const showReconcileAction = computedPaymentStatus === ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT;

    const refundProgressMessage = getRefundProgressMessage(
        paymentInfo.refundInfo,
        paymentInfo.updatedAt,
        actorType.isPatient,
        t
    );

    return (
        <div className="flex flex-col divide-y divide-default">
            
            <PaymentHeaderRow
                totalAmount={totalAmount}
                pgPaymentId={paymentInfo.pgPaymentId}
                paidAt={paymentInfo.paidAt}
                badgeConfig={badgeConfig}
                t={t}
            />

            <PaymentStatusMessage message={statusMessage} />

            {hasRefund && paymentInfo.refundInfo && (
                <RefundSection 
                    refundInfo={paymentInfo.refundInfo} 
                    paymentInfo={paymentInfo} 
                    t={t} 
                    actorType={actorType}
                />
            )}

            <RefundProgressMessageView message={refundProgressMessage} />

            <LegacyRefundInDaysMessage show={showLegacyRefundMsg} t={t} />

            {showReconcileAction && (
                <ReconcilePaymentSection
                    apptId={apptId}
                    onPaymentReconciled={onPaymentReconciled}
                    t={t}
                />
            )}
        </div>
    );
}

//#region Sub-Components
function PaymentHeaderRow({ totalAmount, pgPaymentId, paidAt, badgeConfig, t }: { totalAmount: number, pgPaymentId: string | null, paidAt: Date | null, badgeConfig: PaymentBadgeData, t: TFunction }) {
    return (
        <div className="px-4 py-3">
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                    <span className="text-xs text-secondary tracking-wide">
                        {t("labels.consultationFee", { ns: apptBaseNamespace })}
                    </span>
                    <span className="text-xl font-bold text-default">
                        {formatAmtWithSymbol(totalAmount)}
                    </span>
                    {pgPaymentId && (
                        <span className="text-xs text-secondary">
                            {t("labels.transactionId", { ns: apptBaseNamespace })}: {pgPaymentId}
                        </span>
                    )}
                    {paidAt && (
                        <span className="text-xs text-secondary">
                            {t("labels.paymentDate", { ns: apptBaseNamespace })}: {formatDateTime(paidAt)}
                        </span>
                    )}
                </div>
                <PaymentStatusBadge config={badgeConfig} t={t} />
            </div>
        </div>
    );
}

function PaymentStatusMessage({ message }: { message: string | null }) {
    if (!message) return null;
    return (
        <div className="px-4 py-3">
            <p className="text-sm text-secondary">{message}</p>
        </div>
    );
}

function RefundProgressMessageView({ message }: { message: string | null }) {
    if (!message) return null;
    return (
        <div className="bg-amber-50">
            <p className="p-4 text-sm text-amber-900 border-l-4 border-amber-500">
                {message}
            </p>
        </div>
    );
}

function LegacyRefundInDaysMessage({ show, t }: { show: boolean, t: TFunction }) {
    if (!show) return null;
    return (
        <div className="px-4 py-3 bg-amber-50">
            <p className="text-sm text-amber-700">
                {t("messages.refundInDays", {
                    ns: apptBaseNamespace,
                    days: t("labels.refundDays", { ns: apptBaseNamespace })
                })}
            </p>
        </div>
    );
}
//#endregion

// Code Review: COMPLETED
function ReconcilePaymentSection({
    apptId,
    onPaymentReconciled,
    t
}: {
    apptId: string;
    onPaymentReconciled?: () => void;
    t: TFunction;
}) {
    const [isLoading, setIsLoading] = useState(false);

    const handleReconcile = async () => {
        setIsLoading(true);
        try {
            const result = await reconcileApptPayment(apptId);
            if (result.isData()) {
                toast.success(t("messages.reconcileSuccess", { ns: apptBaseNamespace }));
                onPaymentReconciled?.();
            } else {
                toast.error(t("messages.reconcileError", { ns: apptBaseNamespace }));
            }
        } catch {
            toast.error(t("messages.reconcileError", { ns: apptBaseNamespace }));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="px-4 py-3">
            <Button
                variant="outline"
                size="default"
                onClick={handleReconcile}
                disabled={isLoading}
                className="w-full"
            >
                {isLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                ) : (
                    <RefreshCw className="size-4" />
                )}
                {t("actions.reconcilePayment", { ns: apptBaseNamespace })}
            </Button>
        </div>
    );
}
//#endregion

//#region Helpers & Badges
// Code Review: COMPLETED
type PaymentBadgeVariant = "success" | "warning" | "error" | "muted";

interface PaymentBadgeData {
    labelKey: string;
    variant: PaymentBadgeVariant;
    icon: LucideIcon;
}

function getPaymentStatusBadgeConfig(status: ApptComputedPaymentStatus): PaymentBadgeData {
    switch (status) {
        case ApptComputedPaymentStatus.UNPAID_PENDING:
            return { labelKey: "pending", variant: "warning", icon: Clock };
        case ApptComputedPaymentStatus.UNPAID_CANCELLED:
            return { labelKey: "cancelled", variant: "error", icon: XCircle };
        case ApptComputedPaymentStatus.UNPAID_EXPIRED:
            return { labelKey: "cancelled", variant: "muted", icon: XCircle };
        case ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT:
            return { labelKey: "processing", variant: "warning", icon: Clock };
        case ApptComputedPaymentStatus.APPROVED_CANCELLED:
            return { labelKey: "cancelled", variant: "error", icon: XCircle };
        case ApptComputedPaymentStatus.APPROVED_EXPIRED:
            return { labelKey: "expired", variant: "muted", icon: XCircle };
        case ApptComputedPaymentStatus.RECEIVED_CONFIRMED:
            return { labelKey: "success", variant: "success", icon: CheckCircle };
        case ApptComputedPaymentStatus.RECEIVED_CANCELLED:
            return { labelKey: "success", variant: "success", icon: CheckCircle };
        case ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION:
            return { labelKey: "receivedPostCancel", variant: "warning", icon: Clock };
        default:
            return { labelKey: "pending", variant: "warning", icon: Clock };
    }
}

const BADGE_VARIANT_STYLES: Record<PaymentBadgeVariant, string> = {
    success: "bg-success text-on-success border-transparent",
    warning: "bg-amber-500 text-white border-transparent",
    error: "bg-destructive text-on-destructive border-transparent",
    muted: "bg-neutral-400 text-white border-transparent"
};

function PaymentStatusBadge({ config, t }: { config: PaymentBadgeData; t: TFunction }) {
    const Icon = config.icon;
    return (
        <Badge
            variant="outline"
            className={cn("font-semibold", BADGE_VARIANT_STYLES[config.variant])}
        >
            <Icon className="size-3" />
            {t(`paymentStatus.${config.labelKey}`, { ns: apptBaseNamespace })}
        </Badge>
    );
}

// Code Review: COMPLETED
function getStatusMessage(
    status: ApptComputedPaymentStatus,
    isPatient: boolean,
    hasRefund: boolean,
    t: TFunction
): string | null {
    const key = isPatient ? "patient" : "staff";
    const ns = apptBaseNamespace;

    switch (status) {
        case ApptComputedPaymentStatus.UNPAID_PENDING:
            return t(`computedPaymentStatus.unpaidPending.${key}`, { ns });
        case ApptComputedPaymentStatus.UNPAID_CANCELLED:
        case ApptComputedPaymentStatus.UNPAID_EXPIRED:
            return t("messages.noPaymentMade", { ns });
        case ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT:
            return t(`computedPaymentStatus.approvedPendingReceipt.${key}`, { ns });
        case ApptComputedPaymentStatus.RECEIVED_CANCELLED:
            // Hide message when refund section is visible (avoids redundancy)
            return hasRefund ? null : t(`computedPaymentStatus.receivedCancelled.${key}`, { ns });
        case ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION:
            // Always show for edge case - user needs to understand the situation
            return t("messages.fullRefundSoon", { ns });
        default:
            return null;
    }
}

function shouldShowRefundMessage(status: ApptComputedPaymentStatus): boolean {
    return (
        status === ApptComputedPaymentStatus.APPROVED_CANCELLED ||
        status === ApptComputedPaymentStatus.APPROVED_EXPIRED
    );
}

function getRefundProgressMessage(
    refundInfo: ApptRefundInfo | null,
    referenceDate: Date,
    isPatient: boolean,
    t: TFunction
): string | null {
    if (!refundInfo) return null;

    const status = refundInfo.refundStatus;
    const isPending = status === CancellationRefundStatus.CREATED || status === CancellationRefundStatus.PROCESSING;
    const isProcessedOrFailed = status === CancellationRefundStatus.COMPLETED || status === CancellationRefundStatus.FAILED;

    const daysPassed = dayjs().diff(dayjs(referenceDate), 'day');
    const isOverdue = daysPassed > 9;

    const userKey = isPatient ? "patient" : "staff";
    const ns = apptBaseNamespace;

    if (isPending) {
        if (isOverdue) {
            return t(`messages.refundProcessedOrOverdue.${userKey}`, { ns });
        } else {
            return t(`messages.refundInitiated.${userKey}`, { ns, date: formatDate(referenceDate) });
        }
    } else if (isProcessedOrFailed) {
        return t(`messages.refundProcessedOrOverdue.${userKey}`, { ns });
    }

    return null;
}
//#endregion

//#region Refund Section (Integrated)
/**
 * Section displaying refund details with a complete calculation breakdown.
 * Shows: Amount Paid, Processing Fee, Net Refundable, Refund Rate, Calculated & Final Refund.
 */
export function RefundSection({ refundInfo, paymentInfo, t, actorType }: { refundInfo: ApptRefundInfo; paymentInfo: ApptPaymentInfo; t: TFunction; actorType: UserType }) {
    const totalAmount = paymentInfo.totalAmount;
    const pgFee = paymentInfo.pgFee ?? 0;
    const netRefundable = totalAmount - pgFee;
    const deduction = netRefundable - refundInfo.calculatedRefundAmount;
    const hasRefundDifference = refundInfo.calculatedRefundAmount !== refundInfo.refundAmount;

    return (
        <div className="p-4">
            {/* Header with Status */}
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-amber-100 text-amber-700">
                        <RotateCcw className="size-4" />
                    </div>
                    <span className="text-sm font-bold text-default tracking-wide">
                        {t("labels.refundDetails", { ns: apptBaseNamespace })}
                    </span>
                </div>
                <ApptRefundStatusBadge
                    status={refundInfo.refundStatus}
                    showIcon
                    className="font-semibold"
                />
            </div>

            {/* Calculation Box */}
            <div className="bg-neutral-50 rounded-lg border border-neutral-200/60 p-3">
                {/* 1. Amount Paid */}
                <div className="flex justify-between items-center py-1">
                    <span className="text-secondary text-sm">
                        {t("labels.amountPaid", { ns: apptBaseNamespace })}
                    </span>
                    <span className="font-medium text-default text-sm tabular-nums">
                        {formatAmtWithSymbol(totalAmount)}
                    </span>
                </div>

                {/* 2. Less: Processing Fee */}
                {pgFee > 0 && (
                    <div className="flex justify-between items-center py-1">
                        <span className="text-secondary text-sm">
                            {t("labels.lessPgFee", { ns: apptBaseNamespace })}
                        </span>
                        <span className="font-medium text-destructive text-sm tabular-nums">
                            - {formatAmtWithSymbol(pgFee)}
                        </span>
                    </div>
                )}

                {/* Divider 1: Net Refundable subtotal (Full Width) */}
                {pgFee > 0 && (
                    <div className="border-t border-neutral-200 -mx-3 my-2" />
                )}

                {/* 3. Net Refundable (if PG fee exists) */}
                {pgFee > 0 && (
                    <div className="flex justify-between items-center py-1">
                        <span className="text-default text-sm font-medium">
                            {t("labels.netRefundable", { ns: apptBaseNamespace })}
                        </span>
                        <span className="font-semibold text-default text-sm tabular-nums">
                            {formatAmtWithSymbol(netRefundable)}
                        </span>
                    </div>
                )}

                {/* 4. Refund Rate (Tier) */}
                <div className="flex justify-between items-center py-1">
                    <span className="text-secondary text-sm">
                        {t("labels.refundRate", { ns: apptBaseNamespace })} ({t(`refundTier.${refundInfo.refundTier.value}`, { ns: apptBaseNamespace, defaultValue: refundInfo.refundTier.label })})
                    </span>
                    <span className="font-medium text-default text-sm tabular-nums">
                        {refundInfo.refundPercentage}%
                    </span>
                </div>

                {/* 5. Less: Cancellation Charges */}
                {deduction > 0 && (
                    <div className="flex justify-between items-center py-1">
                        <span className="text-secondary text-sm">
                            {t("labels.lessCancellationCharges", { ns: apptBaseNamespace })}
                        </span>
                        <span className="font-medium text-destructive text-sm tabular-nums">
                            - {formatAmtWithSymbol(deduction)}
                        </span>
                    </div>
                )}

                {/* Divider 2: Calculated Refund (Full Width) */}
                {hasRefundDifference && (
                    <div className="border-t border-neutral-200 -mx-3 my-2" />
                )}

                {/* 5. Calculated Refund (only if different from final) */}
                {hasRefundDifference && (
                    <div className="flex justify-between items-center py-1">
                        <span className="text-secondary text-sm">
                            {t("labels.calculatedRefund", { ns: apptBaseNamespace })}
                        </span>
                        <span className="text-tertiary text-sm line-through tabular-nums">
                            {formatAmtWithSymbol(refundInfo.calculatedRefundAmount)}
                        </span>
                    </div>
                )}

                {/* Final Amount - Highlighted Section */}
                <div className="-mx-3 -mb-3 mt-3 bg-neutral-100 px-3 py-3 border-t border-neutral-200 flex items-center justify-between">
                    <span className="text-default text-sm font-bold">
                        {t(actorType.isPatient ? "labels.yourRefund" : "labels.refundAmount", { ns: apptBaseNamespace })}
                    </span>
                    <span className={cn(
                        "text-xl font-bold tabular-nums",
                        refundInfo.refundAmount > 0 ? "text-primary" : "text-destructive"
                    )}>
                        {formatAmtWithSymbol(refundInfo.refundAmount)}
                    </span>
                </div>
            </div>

            {/* Footer Metadata (Mode, Reason) */}
            <div className="flex flex-col gap-2 mt-3 text-xs">
                {refundInfo.refundMode && (
                    <div className="flex justify-between items-center">
                        <span className="text-secondary">{t("labels.refundMode", { ns: apptBaseNamespace })}</span>
                        <span className="font-medium text-default">{refundInfo.refundMode.label}</span>
                    </div>
                )}
                {refundInfo.ineligibleReason && (
                    <div className="flex justify-between items-center pt-1 border-t border-default/10">
                        <span className="text-secondary">{t("labels.ineligibleReason", { ns: apptBaseNamespace })}</span>
                        <span className="font-medium text-amber-600">{refundInfo.ineligibleReason.label}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
//#endregion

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
            <span className="text-default">{label}:</span>{" "}
            <span className={`text-default ${mono ? "font-mono text-xs" : "font-medium"} ${breakAll ? "break-all" : ""}`}>
                {value}
            </span>
        </div>
    );
}
//#endregion