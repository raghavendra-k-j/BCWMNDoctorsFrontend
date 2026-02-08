import { formatDateTime } from "@/core/utils/date-fmt";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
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
    const { t } = useTranslation(apptBaseNamespace);

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold">{t("labels.apptDetails")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="grid gap-1">
                    <span className="text-muted-foreground">{t("labels.apptId")}</span>
                    <span className="font-medium">{formatHashedId(appt.apptId)}</span>
                </div>

                <div className="grid gap-1">
                    <span className="text-muted-foreground">{t("labels.apptDateTime")}</span>
                    <span className="font-medium">{formatDateTime(appt.slotInfo.startsAt)}</span>
                </div>

                <div className="grid gap-1">
                    <span className="text-muted-foreground">{t("labels.apptClinicalCategory")}</span>
                    <span className="font-medium">{appt.clinicalCategory.name}</span>
                </div>

                <div className="grid gap-1">
                    <span className="text-muted-foreground">{t("labels.apptType")}</span>
                    <span className="font-medium">{appt.apptType.name}</span>
                </div>

                <div className="col-span-1 md:col-span-2 grid gap-1">
                    <span className="text-muted-foreground">{t("labels.reason")}</span>
                    <span className="font-medium">{appt.reason}</span>
                </div>

                {appt.symptoms && (
                    <div className="col-span-1 md:col-span-2 grid gap-1">
                        <span className="text-muted-foreground">{t("labels.symptoms")}</span>
                        <span className="font-medium">{appt.symptoms}</span>
                    </div>
                )}
            </div>
        </div>
    );
}

function MedicalRecordsListView() {
    return <div />;
}
