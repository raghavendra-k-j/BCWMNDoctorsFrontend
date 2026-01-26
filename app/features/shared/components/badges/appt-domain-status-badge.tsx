import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";

interface ApptDomainStatusBadgeProps {
    status: string | null;
    isFreeAppointment?: boolean;
    className?: string;
    asChild?: boolean;
}

export function ApptDomainStatusBadge({
    status,
    isFreeAppointment = false,
    className,
    asChild,
    ...props
}: ApptDomainStatusBadgeProps) {
    const { t } = useTranslation([apptBaseNamespace]);

    // If it's a free appointment, show "No Charge" regardless of status
    const displayStatus = isFreeAppointment ? "free" : (status?.toLowerCase() || "unknown");

    const getColors = (statusValue: string) => {
        switch (statusValue) {
            case "success":
                return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700";
            case "pending":
                return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700";
            case "cancelled":
                return "bg-red-50 text-red-700 border-red-200 hover:bg-red-50 hover:text-red-700";
            case "free":
                return "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-50 hover:text-blue-700";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
        }
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(displayStatus), className)}
            asChild={asChild}
            {...props}
        >
            {displayStatus === "free" ? t(`paymentStatus.${displayStatus}`) : t(`paymentDomainStatus.${displayStatus}`)}
        </Badge>
    );
}