import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";

interface ReportsStatusBadgeProps {
    isMedicalRecordsUploaded?: boolean | null;
    hasMedicalRecordsToUpload?: boolean;
    className?: string;
    asChild?: boolean;
}

export function ReportsStatusBadge({
    isMedicalRecordsUploaded = false,
    hasMedicalRecordsToUpload = false,
    className,
    asChild,
    ...props
}: ReportsStatusBadgeProps) {
    const { t } = useTranslation([apptBaseNamespace]);

    let status: "notRequired" | "pending" | "uploaded";
    if (!hasMedicalRecordsToUpload) {
        status = "notRequired";
    } else if (isMedicalRecordsUploaded) {
        status = "uploaded";
    } else {
        status = "pending";
    }

    const getColors = (statusValue: typeof status) => {
        switch (statusValue) {
            case "notRequired":
                return "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700";
            case "uploaded":
                return "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700";
            case "pending":
                return "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700";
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
            {t(`reportUploadStatuses.${status}`)}
        </Badge>
    );
}