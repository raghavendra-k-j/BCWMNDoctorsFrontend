import { AppointmentPaymentStatus } from "@/domain/appointment/models/appointment-payment-status";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface AppointmentPaymentStatusBadgeProps {
    status: AppointmentPaymentStatus;
    className?: string;
    asChild?: boolean;
}

export function AppointmentPaymentStatusBadge({
    status,
    className,
    asChild,
    ...props
}: AppointmentPaymentStatusBadgeProps) {
    const getColors = (value: string) => {
        switch (value) {
            case "COMPLETED":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "PENDING":
                return "bg-amber-50 text-amber-700 border-amber-200";
            case "REFUNDED":
                return "bg-red-50 text-red-700 border-red-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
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