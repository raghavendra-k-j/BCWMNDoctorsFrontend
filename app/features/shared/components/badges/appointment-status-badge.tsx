import { AppointmentStatus } from "@/domain/appointment/models/appointment-status";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";

interface AppointmentStatusBadgeProps {
    status: AppointmentStatus;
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
            case "CONFIRMED":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "INITIATED":
                return "bg-amber-50 text-amber-700 border-amber-200";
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