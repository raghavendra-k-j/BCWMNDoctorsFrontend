import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";

const STATUS_COLORS: Record<MedicalRecordsStatus, string> = {
    [MedicalRecordsStatus.NOT_REQUIRED]: "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-50 hover:text-gray-700",
    [MedicalRecordsStatus.UPLOADED]: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700",
    [MedicalRecordsStatus.PENDING]: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50 hover:text-amber-700",
};

// Map enum values to translation keys
const STATUS_TRANSLATION_KEYS: Record<MedicalRecordsStatus, string> = {
    [MedicalRecordsStatus.NOT_REQUIRED]: "notRequired",
    [MedicalRecordsStatus.UPLOADED]: "uploaded",
    [MedicalRecordsStatus.PENDING]: "pending",
};

interface ReportsStatusBadgeProps {
    medicalRecordsStatus: MedicalRecordsStatus;
    className?: string;
    asChild?: boolean;
}

export function ReportsStatusBadge({
    medicalRecordsStatus,
    className,
    asChild,
}: ReportsStatusBadgeProps) {
    const { t } = useTranslation([apptBaseNamespace]);

    const translationKey = STATUS_TRANSLATION_KEYS[medicalRecordsStatus];

    return (
        <Badge
            variant="outline"
            className={cn(STATUS_COLORS[medicalRecordsStatus], className)}
            asChild={asChild}
        >
            {t(`reportUploadStatuses.${translationKey}`)}
        </Badge>
    );
}
