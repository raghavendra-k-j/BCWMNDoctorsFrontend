import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";

interface ReportsStatusBadgeProps {
    reportsUploaded?: boolean;
    hasRecordsToUpload?: boolean;
    className?: string;
    asChild?: boolean;
}

export function ReportsStatusBadge({
    reportsUploaded = false,
    hasRecordsToUpload = false,
    className,
    asChild,
    ...props
}: ReportsStatusBadgeProps) {
    const { t } = useTranslation([apptBaseNamespace]);

    let status: "notRequired" | "pending" | "uploaded";
    if (!hasRecordsToUpload) {
        status = "notRequired";
    } else if (reportsUploaded) {
        status = "uploaded";
    } else {
        status = "pending";
    }

    const getColors = (statusValue: typeof status) => {
        switch (statusValue) {
            case "notRequired":
                return "bg-gray-50 text-gray-700 border-gray-200";
            case "uploaded":
                return "bg-emerald-50 text-emerald-700 border-emerald-200";
            case "pending":
                return "bg-amber-50 text-amber-700 border-amber-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    return (
        <Badge
            variant="outline"
            className={cn(getColors(status), className)}
            asChild={asChild}
            {...props}
        >
            {t(`reportUploadStatuses.${status}`)}
        </Badge>
    );
}