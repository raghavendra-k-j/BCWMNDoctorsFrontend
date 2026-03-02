import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import type { CancellationRefundStatus } from "@/domain/appt/models/cancellation-refund-status";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, HelpCircle, Loader2, RotateCcw, XCircle } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { apptPaymentStatusUIConfigs } from "@/features/common/apptmgmt/components/status-ui-config";
import { ApptPaymentDerivedUserStatus } from "@/domain/appt/models/appt-derived-statuses";

type ComputedStatus =
    | "paid" | "pending" | "success" | "failed" | "cancelled" | "free"
    | "refundPending" | "refundProcessing" | "refunded" | "refundFailed" | "refundIneligible"
    | "unknown";

interface StatusConfig {
    icon: LucideIcon;
    classes: string;
}

const getStatusClasses = (configKey: ApptPaymentDerivedUserStatus) => {
    const config = apptPaymentStatusUIConfigs[configKey];
    return cn(config.badgeBgClassName, config.badgeFgClassName, config.borderClassName, config.hoverBgClassName, config.hoverFgClassName);
};

const STATUS_CONFIG: Record<ComputedStatus, StatusConfig> = {
    paid: {
        icon: CheckCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.PAID),
    },
    pending: {
        icon: Clock,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.PENDING),
    },
    success: {
        icon: CheckCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.PAID),
    },
    failed: {
        icon: XCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.CANCELLED),
    },
    cancelled: {
        icon: XCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.CANCELLED),
    },
    free: {
        icon: CheckCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.NO_CHARGE),
    },
    refundPending: {
        icon: RotateCcw,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.PENDING),
    },
    refundProcessing: {
        icon: Loader2,
        classes: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700",
    },
    refunded: {
        icon: CheckCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.REFUNDED),
    },
    refundFailed: {
        icon: XCircle,
        classes: getStatusClasses(ApptPaymentDerivedUserStatus.CANCELLED),
    },
    refundIneligible: {
        icon: XCircle,
        classes: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700",
    },
    unknown: {
        icon: HelpCircle,
        classes: "bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-500",
    },
};

// Payment Status Badge
interface ApptPaymentStatusBadgeProps {
    status: ApptPaymentStatus | null;
    isFreeAppointment?: boolean;
    showIcon?: boolean;
    className?: string;
}

function ApptPaymentStatusBadgeComponent({
    status,
    isFreeAppointment = false,
    showIcon = false,
    className,
}: ApptPaymentStatusBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const computedStatus: ComputedStatus = isFreeAppointment
        ? "free"
        : status
            ? (status.value === "SUCCESS" ? "success" : status.value.toLowerCase() as ComputedStatus)
            : "unknown";

    const config = STATUS_CONFIG[computedStatus] ?? STATUS_CONFIG.unknown;
    const Icon = config.icon;
    const label = t(`paymentStatus.${computedStatus}`);

    return (
        <Badge variant="outline" className={cn("border-none", config.classes, className)}>
            {showIcon && <Icon className="size-3" />}
            {label}
        </Badge>
    );
}

export const ApptPaymentStatusBadge = memo(ApptPaymentStatusBadgeComponent);

// Refund Status Badge
interface ApptRefundStatusBadgeProps {
    status: CancellationRefundStatus | null;
    isFreeAppointment?: boolean;
    showIcon?: boolean;
    className?: string;
}

function ApptRefundStatusBadgeComponent({
    status,
    isFreeAppointment = false,
    showIcon = false,
    className,
}: ApptRefundStatusBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    let computedStatus: ComputedStatus = "unknown";
    if (isFreeAppointment) {
        computedStatus = "free";
    } else if (status) {
        switch (status.value) {
            case "CREATED": computedStatus = "refundPending"; break;
            case "PROCESSING": computedStatus = "refundProcessing"; break;
            case "COMPLETED": computedStatus = "refunded"; break;
            case "FAILED": computedStatus = "refundFailed"; break;
            case "INELIGIBLE": computedStatus = "refundIneligible"; break;
        }
    }

    const config = STATUS_CONFIG[computedStatus];
    const Icon = config.icon;
    const label = t(`paymentStatus.${computedStatus}`);

    return (
        <Badge variant="outline" className={cn("border-none", config.classes, className)}>
            {showIcon && <Icon className="size-3" />}
            {label}
        </Badge>
    );
}

export const ApptRefundStatusBadge = memo(ApptRefundStatusBadgeComponent);

// Combined Payment & Refund Badge - refund takes priority
interface ApptPaymentRefundStatusBadgeProps {
    paymentStatus: ApptPaymentStatus | null;
    refundStatus?: CancellationRefundStatus | null;
    isFreeAppointment?: boolean;
    showIcon?: boolean;
    className?: string;
}

function computeStatus(
    paymentStatus: ApptPaymentStatus | null,
    refundStatus: CancellationRefundStatus | null | undefined,
    isFreeAppointment: boolean = false
): ComputedStatus {
    if (isFreeAppointment) {
        return "free";
    }

    if (refundStatus) {
        switch (refundStatus.value) {
            case "CREATED": return "refundPending";
            case "PROCESSING": return "refundProcessing";
            case "COMPLETED": return "refunded";
            case "FAILED": return "refundFailed";
            case "INELIGIBLE": return "refundIneligible";
        }
    }

    if (paymentStatus) {
        switch (paymentStatus.value) {
            case "PENDING": return "pending";
            case "SUCCESS": return "paid";
            case "FAILED": return "failed";
            case "CANCELLED": return "cancelled";
        }
    }

    return "unknown";
}

function ApptPaymentRefundStatusBadgeComponent({
    paymentStatus,
    refundStatus,
    isFreeAppointment = false,
    showIcon = false,
    className,
}: ApptPaymentRefundStatusBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const computedStatus = computeStatus(paymentStatus, refundStatus, isFreeAppointment);
    const config = STATUS_CONFIG[computedStatus];
    const Icon = config.icon;
    const label = t(`paymentStatus.${computedStatus}`);

    return (
        <Badge variant="outline" className={cn("border-none", config.classes, className)}>
            {showIcon && <Icon className="size-3" />}
            {label}
        </Badge>
    );
}

export const ApptPaymentRefundStatusBadge = memo(ApptPaymentRefundStatusBadgeComponent);