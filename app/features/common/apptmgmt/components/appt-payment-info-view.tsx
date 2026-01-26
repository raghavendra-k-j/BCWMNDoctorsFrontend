import { formatDateTime } from "@/core/utils/date-fmt";
import { ApptComputedPaymentStatus, ApptComputedPaymentStatusCategory } from "@/domain/appt/models/appt-common-types";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import type { ApptRefundInfo } from "@/domain/appt/models/appt-refund-info";
import { reconcileApptPayment } from "@/domain/appt/services/apptmgmt-service";
import type { UserType } from "@/domain/common/models/user-type";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptRefundStatusBadge, ApptPaymentStatusBadge as SharedApptPaymentStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { AlertTriangle, BadgeCheck, CheckCircle, Clock, IndianRupee, Loader2, RefreshCw, XCircle, type LucideIcon } from "lucide-react";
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
    const statusMessage = getStatusMessage(computedPaymentStatus, actorType.isPatient, t);
    const showRefundMessage = shouldShowRefundMessage(computedPaymentStatus);
    const showReconcileButton = computedPaymentStatus === ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT;
    const hasRefund = !!paymentInfo?.refundInfo;

    return (
        <div className="flex flex-col divide-y divide-default">
            {/* Amount + Status Badge Row */}
            <div className="px-4 py-3">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-secondary tracking-wide">
                            {t("labels.consultationFee", { ns: apptBaseNamespace })}
                        </span>
                        <span className="text-xl font-bold text-default">
                            {formatAmtWithSymbol(totalAmount)}
                        </span>
                    </div>
                    <PaymentStatusBadge config={badgeConfig} t={t} />
                </div>
            </div>

            {/* Status Message */}
            {statusMessage && (
                <div className="px-4 py-3">
                    <p className="text-sm text-secondary">{statusMessage}</p>
                </div>
            )}

            {/* Refund Message for Approved Cancelled/Expired */}
            {showRefundMessage && (
                <div className="px-4 py-3 bg-amber-50">
                    <p className="text-sm text-amber-700">
                        {t("messages.refundInDays", {
                            ns: apptBaseNamespace,
                            days: t("labels.refundDays", { ns: apptBaseNamespace })
                        })}
                    </p>
                </div>
            )}

            {/* Refund Row - Only if refundInfo exists */}
            {hasRefund && paymentInfo?.refundInfo && (
                <div className="px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-secondary tracking-wide">
                                {t("labels.refundAmount", { ns: apptBaseNamespace })}
                            </span>
                            <span className="text-lg font-semibold text-default">
                                {formatAmtWithSymbol(paymentInfo.refundInfo.refundAmount)}
                            </span>
                        </div>
                        <ApptRefundStatusBadge
                            status={paymentInfo.refundInfo.status}
                            variant="filled"
                            showIcon
                            className="font-medium"
                        />
                    </div>
                </div>
            )}

            {/* Reconcile Button for Approved Pending Receipt */}
            {showReconcileButton && (
                <ReconcilePaymentSection
                    apptId={apptId}
                    onPaymentReconciled={onPaymentReconciled}
                    t={t}
                />
            )}
        </div>
    );
}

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
            return t(`computedPaymentStatus.receivedCancelled.${key}`, { ns });
        case ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION:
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
//#endregion

//#region Payment Amount Section (Standalone)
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
                <SharedApptPaymentStatusBadge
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

//#region Refund Section (Standalone)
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

//#region Payment Status Message (Standalone)
/**
 * Displays contextual message based on payment status and actor.
 * Uses icons and colors to indicate status category.
 * Code Review: COMPLETED
 */
export function PaymentStatusMessage({
    computedPaymentStatus,
    category,
    isPatient,
    t
}: {
    computedPaymentStatus: ApptComputedPaymentStatus;
    category: ApptComputedPaymentStatusCategory;
    isPatient: boolean;
    t: TFunction;
}) {
    const statusConfig = getStatusConfig(category, computedPaymentStatus);
    const actorKey = isPatient ? "patient" : "staff";
    const translationKey = `computedPaymentStatus.${computedPaymentStatus}`;

    const title = t(`${translationKey}.title`, { ns: apptBaseNamespace });
    const message = t(`${translationKey}.${actorKey}`, { ns: apptBaseNamespace });

    return (
        <div className={`p-4 flex items-start gap-3 ${statusConfig.bgClass}`}>
            <div className={`flex items-center justify-center size-10 rounded-full shrink-0 ${statusConfig.iconBgClass}`}>
                <statusConfig.icon className={`size-5 ${statusConfig.iconColorClass}`} />
            </div>
            <div className="flex flex-col gap-0.5">
                <span className={`text-base font-semibold ${statusConfig.titleColorClass}`}>
                    {title}
                </span>
                <span className="text-sm text-secondary">
                    {message}
                </span>
            </div>
        </div>
    );
}

/**
 * Returns styling configuration based on payment status category.
 * Code Review: COMPLETED
 */
function getStatusConfig(category: ApptComputedPaymentStatusCategory, status: ApptComputedPaymentStatus) {
    // Special handling for edge case
    if (status === ApptComputedPaymentStatus.RECEIVED_POST_CANCELLATION) {
        return {
            icon: AlertTriangle,
            bgClass: "bg-amber-50",
            iconBgClass: "bg-(--color-amber-soft)",
            iconColorClass: "text-(--color-amber-on-soft)",
            titleColorClass: "text-amber-700"
        };
    }

    switch (category) {
        case ApptComputedPaymentStatusCategory.FREE:
            return {
                icon: BadgeCheck,
                bgClass: "",
                iconBgClass: "bg-(--color-emerald-soft)",
                iconColorClass: "text-(--color-emerald-on-soft)",
                titleColorClass: "text-success-700"
            };
        case ApptComputedPaymentStatusCategory.UNPAID:
            // Distinguish between pending (action needed) and terminal states
            if (status === ApptComputedPaymentStatus.UNPAID_PENDING) {
                return {
                    icon: Clock,
                    bgClass: "",
                    iconBgClass: "bg-(--color-amber-soft)",
                    iconColorClass: "text-(--color-amber-on-soft)",
                    titleColorClass: "text-amber-700"
                };
            }
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-secondary"
            };
        case ApptComputedPaymentStatusCategory.APPROVED:
            if (status === ApptComputedPaymentStatus.APPROVED_PENDING_RECEIPT) {
                return {
                    icon: Clock,
                    bgClass: "",
                    iconBgClass: "bg-(--color-blue-soft)",
                    iconColorClass: "text-(--color-blue-on-soft)",
                    titleColorClass: "text-blue-700"
                };
            }
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-secondary"
            };
        case ApptComputedPaymentStatusCategory.RECEIVED:
            if (status === ApptComputedPaymentStatus.RECEIVED_CONFIRMED) {
                return {
                    icon: BadgeCheck,
                    bgClass: "",
                    iconBgClass: "bg-(--color-emerald-soft)",
                    iconColorClass: "text-(--color-emerald-on-soft)",
                    titleColorClass: "text-success-700"
                };
            }
            // RECEIVED_CANCELLED
            return {
                icon: XCircle,
                bgClass: "",
                iconBgClass: "bg-(--color-amber-soft)",
                iconColorClass: "text-(--color-amber-on-soft)",
                titleColorClass: "text-amber-700"
            };
        default:
            return {
                icon: IndianRupee,
                bgClass: "",
                iconBgClass: "bg-(--color-slate-soft)",
                iconColorClass: "text-(--color-slate-on-soft)",
                titleColorClass: "text-default"
            };
    }
}
//#endregion
