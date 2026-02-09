import { formatDateTime } from "@/core/utils/date-fmt";
import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

interface VisitDetailsProps {
    visitInfo: ApptVisitInfo;
}

export function VisitDetails({ visitInfo }: VisitDetailsProps) {
    const { t } = useTranslation([apptBaseNamespace]);

    return (
        <div className="grid grid-cols-1 gap-4 text-sm">
            <DetailItem
                label={t("visitInfo.visitId", { ns: apptBaseNamespace })}
                value={formatHashedId(visitInfo.visitId)}
                valueClassName="font-semibold"
            />
            <DetailItem
                label={t("visitInfo.visitCreatedUnder", { ns: apptBaseNamespace })}
                value={
                    typeof visitInfo.visitInternalCategory === 'string'
                        ? visitInfo.visitInternalCategory
                        : (visitInfo.visitInternalCategory as any).label ?? visitInfo.visitInternalCategory
                }
            />
            <DetailItem
                label={t("visitInfo.complaints", { ns: apptBaseNamespace })}
                value={visitInfo.complaints || t("visitInfo.noComplaints", { ns: apptBaseNamespace })}
            />
            <DetailItem
                label={t("visitInfo.createdAt", { ns: apptBaseNamespace })}
                value={formatDateTime(visitInfo.createdAt)}
            />
        </div>
    );
}

function DetailItem({ label, value, valueClassName = "font-medium" }: { label: string, value: React.ReactNode, valueClassName?: string }) {
    return (
        <div>
            <p className="text-secondary text-xs font-medium">{label}</p>
            <p className={`mt-1 ${valueClassName}`}>{value}</p>
        </div>
    );
}
