import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";
import { reportUploadStatusUIConfigs } from "@/features/common/apptmgmt/components/status-ui-config";

// Map enum values to translation keys
const STATUS_TRANSLATION_KEYS: Record<MedicalRecordsStatus, string> = {
    [MedicalRecordsStatus.NO]: "notRequired",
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
    const config = reportUploadStatusUIConfigs[medicalRecordsStatus];

    const translationKey = STATUS_TRANSLATION_KEYS[medicalRecordsStatus];

    return (
        <Badge
            variant="outline"
            className={cn(
                "border-none",
                config.badgeBgClassName,
                config.badgeFgClassName,
                config.borderClassName,
                className
            )}
            asChild={asChild}
        >
            {t(`reportUploadStatuses.${translationKey}`)}
        </Badge>
    );
}
