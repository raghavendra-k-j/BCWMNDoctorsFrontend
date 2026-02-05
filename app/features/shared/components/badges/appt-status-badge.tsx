import { ApptDerivedPaymentStatus, ApptDerivedStatus, apptDerivedUserStatuses, apptPaymentDerivedStatuses } from "@/domain/appt/models/appt-derived-statuses";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface AppointmentStatusBadgeProps {
    status: ApptStatus;
    className?: string;
    asChild?: boolean;
}

export function AppointmentStatusBadge({
    status,
    className,
    asChild,
    ...props
}: AppointmentStatusBadgeProps) {
    const getColors = (value: string) => {
        switch (value) {
            case ApptStatus.TENTATIVE.value:
                return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700";
            case ApptStatus.CONFIRMED.value:
                return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700";
            case ApptStatus.COMPLETED.value:
                return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700";
            case ApptStatus.CANCELLED.value:
                return "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
        }
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(status.value), className)}
            asChild={asChild}
            {...props}
        >
            {status.label}
        </Badge>
    );
}

interface ApptDerivedStatusBadgeProps {
    status: ApptDerivedStatus;
    className?: string;
    asChild?: boolean;
}

export function ApptDerivedStatusBadge({
    status,
    className,
    asChild,
    ...props
}: ApptDerivedStatusBadgeProps) {
    const getColors = (value: ApptDerivedStatus) => {
        switch (value) {
            case ApptDerivedStatus.PAYMENT_PENDING:
                return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700";
            case ApptDerivedStatus.CONFIRMED:
                return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700";
            case ApptDerivedStatus.COMPLETED:
                return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700";
            case ApptDerivedStatus.CANCELLED:
                return "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700";
            case ApptDerivedStatus.RESERVATION_EXPIRED:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
        }
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(status), className)}
            asChild={asChild}
            {...props}
        >
            {apptDerivedUserStatuses[status]}
        </Badge>
    );
}

interface ApptPaymentDerivedStatusBadgeProps {
    status: ApptDerivedPaymentStatus;
    className?: string;
    asChild?: boolean;
}

export function ApptPaymentDerivedStatusBadge({
    status,
    className,
    asChild,
    ...props
}: ApptPaymentDerivedStatusBadgeProps) {
    const getColors = (value: ApptDerivedPaymentStatus) => {
        switch (value) {
            case ApptDerivedPaymentStatus.NO_CHARGE:
                return "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-700";
            case ApptDerivedPaymentStatus.PENDING:
                return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700";
            case ApptDerivedPaymentStatus.RESERVATION_EXPIRED:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
            case ApptDerivedPaymentStatus.PAID:
                return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700";
            case ApptDerivedPaymentStatus.CANCELLED:
                return "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700";
            case ApptDerivedPaymentStatus.REFUNDED:
                return "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-50 hover:text-purple-700";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
        }
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(status), className)}
            asChild={asChild}
            {...props}
        >
            {apptPaymentDerivedStatuses[status]}
        </Badge>
    );
}
