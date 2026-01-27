import type { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import type { CancellationRefundStatus } from "@/domain/appt/models/cancellation-refund-status";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, HelpCircle, Loader2, RotateCcw, XCircle } from "lucide-react";
import { memo } from "react";
import { useTranslation } from "react-i18next";

type ComputedStatus = 
    | "paid" | "pending" | "success" | "failed" | "cancelled" | "free"
    | "refundPending" | "refundProcessing" | "refunded" | "refundFailed" | "refundIneligible"
    | "unknown";

interface StatusConfig {
    icon: LucideIcon;
    filled: string;
    outline: string;
}

const STATUS_CONFIG: Record<ComputedStatus, StatusConfig> = {
    paid: {
        icon: CheckCircle,
        filled: "bg-success text-on-success border-transparent hover:bg-success hover:text-on-success",
        outline: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700",
    },
    pending: {
        icon: Clock,
        filled: "bg-yellow-500 text-white border-transparent hover:bg-yellow-500 hover:text-white",
        outline: "bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-100 hover:text-yellow-700",
    },
    success: {
        icon: CheckCircle,
        filled: "bg-success text-on-success border-transparent hover:bg-success hover:text-on-success",
        outline: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700",
    },
    failed: {
        icon: XCircle,
        filled: "bg-destructive text-on-destructive border-transparent hover:bg-destructive hover:text-on-destructive",
        outline: "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700",
    },
    cancelled: {
        icon: XCircle,
        filled: "bg-destructive text-on-destructive border-transparent hover:bg-destructive hover:text-on-destructive",
        outline: "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700",
    },
    free: {
        icon: CheckCircle,
        filled: "bg-green-500 text-white border-transparent hover:bg-green-500 hover:text-white",
        outline: "bg-green-50 text-green-700 border-green-200 hover:bg-green-50 hover:text-green-700",
    },
    refundPending: {
        icon: RotateCcw,
        filled: "bg-yellow-500 text-white border-transparent hover:bg-yellow-500 hover:text-white",
        outline: "bg-yellow-100 text-yellow-700 border-yellow-300 hover:bg-yellow-100 hover:text-yellow-700",
    },
    refundProcessing: {
        icon: Loader2,
        filled: "bg-blue-500 text-white border-transparent hover:bg-blue-500 hover:text-white",
        outline: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700",
    },
    refunded: {
        icon: CheckCircle,
        filled: "bg-success text-on-success border-transparent hover:bg-success hover:text-on-success",
        outline: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700",
    },
    refundFailed: {
        icon: XCircle,
        filled: "bg-destructive text-on-destructive border-transparent hover:bg-destructive hover:text-on-destructive",
        outline: "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700",
    },
    refundIneligible: {
        icon: XCircle,
        filled: "bg-amber-500 text-white border-transparent hover:bg-amber-500 hover:text-white",
        outline: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700",
    },
    unknown: {
        icon: HelpCircle,
        filled: "bg-neutral-400 text-white border-transparent hover:bg-neutral-400 hover:text-white",
        outline: "bg-neutral-50 text-neutral-500 border-neutral-200 hover:bg-neutral-50 hover:text-neutral-500",
    },
};

// Payment Status Badge
interface ApptPaymentStatusBadgeProps {
    status: ApptPaymentStatus | null;
    isFreeAppointment?: boolean;
    variant?: "filled" | "outline";
    showIcon?: boolean;
    className?: string;
}

function ApptPaymentStatusBadgeComponent({
    status,
    isFreeAppointment = false,
    variant = "outline",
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
    const variantClass = variant === "filled" ? config.filled : config.outline;

    return (
        <Badge variant="outline" className={cn(variantClass, className)}>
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
    variant?: "filled" | "outline";
    showIcon?: boolean;
    className?: string;
}

function ApptRefundStatusBadgeComponent({
    status,
    isFreeAppointment = false,
    variant = "outline",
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
    const variantClass = variant === "filled" ? config.filled : config.outline;

    return (
        <Badge variant="outline" className={cn(variantClass, className)}>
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
    variant?: "filled" | "outline";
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
    variant = "outline",
    showIcon = false,
    className,
}: ApptPaymentRefundStatusBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const computedStatus = computeStatus(paymentStatus, refundStatus, isFreeAppointment);
    const config = STATUS_CONFIG[computedStatus];
    const Icon = config.icon;
    const label = t(`paymentStatus.${computedStatus}`);
    const variantClass = variant === "filled" ? config.filled : config.outline;

    return (
        <Badge variant="outline" className={cn(variantClass, className)}>
            {showIcon && <Icon className="size-3" />}
            {label}
        </Badge>
    );
}

export const ApptPaymentRefundStatusBadge = memo(ApptPaymentRefundStatusBadgeComponent);