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
