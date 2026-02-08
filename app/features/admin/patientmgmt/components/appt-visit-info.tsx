import { formatDateTime, formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace, commonNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";



export function ApptVisitInfoView({ appt }: { appt: ApptDetails }) {
    return (
        <div className="space-y-6">
            <ApptInfoView appt={appt} />
            <MedicalRecordsListView />
        </div>
    );
}

function ApptInfoView({ appt }: { appt: ApptDetails }) {
    const { t } = useTranslation([apptBaseNamespace, commonNamespace]);

    return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <ApptInfoItem label={t("labels.apptId", { ns: apptBaseNamespace })} value={formatHashedId(appt.apptId)} />
            <ApptInfoItem label={t("labels.apptClinicalCategory", { ns: apptBaseNamespace })} value={appt.clinicalCategory.name} />

            <ApptInfoItem label={t("labels.date", { ns: commonNamespace })} value={formatDate(appt.slotInfo.startsAt)} />
            <ApptInfoItem label={t("labels.time", { ns: commonNamespace })} value={formatTime(appt.slotInfo.startsAt)} />

            <ApptInfoItem label={t("labels.apptType", { ns: apptBaseNamespace })} value={appt.apptType.name} />
            <ApptInfoItem label={t("labels.consultationMode", { ns: apptBaseNamespace })} value={appt.consultationMode.label} />

            <div className="col-span-2">
                <ApptInfoItem label={t("labels.reason", { ns: apptBaseNamespace })} value={appt.reason} />
            </div>

            {appt.symptoms && (
                <div className="col-span-2">
                    <ApptInfoItem label={t("labels.symptoms", { ns: apptBaseNamespace })} value={appt.symptoms} />
                </div>
            )}
        </div>
    );
}

function ApptInfoItem({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-xs text-secondary">{label}</span>
            <span className="text-sm font-medium text-default">{value}</span>
        </div>
    );
}

function MedicalRecordsListView() {
    return <div />;
}
