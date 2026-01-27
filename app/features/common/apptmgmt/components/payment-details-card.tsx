import { ApptComputedPaymentStatus, ApptComputedPaymentStatusCategory } from "@/domain/appt/models/appt-common-types";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { reconcileApptPayment } from "@/domain/appt/services/apptmgmt-service";
import type { UserType } from "@/domain/common/models/user-type";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ApptRefundStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { CheckCircle, Clock, IndianRupee, Loader2, RefreshCw, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ApptCard, ApptCardHeader } from "./appt-card";

//#region ApptPaymentInfoView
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

/*
* Display the payment info for an appointment in different payment states
*/
// Code Review: COMPLETED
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
                    paymentInfo={paymentInfo}
                    actorType={actorType}
                    onPaymentReconciled={onPaymentReconciled}
                    t={t}
                />
            )}
        </ApptCard>
    );
}
//#endregion


//#region Free Appointment Payment Info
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
//#endregion


//#region Paid Appointment Payment Info
// Code Review: COMPLETED
type PaidApptPaymentInfoViewProps = {
    apptId: string;
    computedPaymentStatus: ApptComputedPaymentStatus;
    paymentInfo: ApptPaymentInfo | null;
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
    const amount = paymentInfo?.totalAmount ?? 0;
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
                            {formatAmtWithSymbol(amount)}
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
                            status={paymentInfo.refundInfo.refundStatus}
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
//#endregion


//#region Reconcile Payment Section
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


//#region Payment Status Badge
// Code Review: COMPLETED
type BadgeVariant = "success" | "warning" | "error" | "muted";

interface BadgeConfig {
    labelKey: string;
    variant: BadgeVariant;
    icon: typeof CheckCircle;
}

function getPaymentStatusBadgeConfig(status: ApptComputedPaymentStatus): BadgeConfig {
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

const BADGE_VARIANT_STYLES: Record<BadgeVariant, string> = {
    success: "bg-success text-on-success border-transparent",
    warning: "bg-amber-500 text-white border-transparent",
    error: "bg-destructive text-on-destructive border-transparent",
    muted: "bg-neutral-400 text-white border-transparent"
};

function PaymentStatusBadge({ config, t }: { config: BadgeConfig; t: TFunction }) {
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
//#endregion


//#region Helper Functions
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
