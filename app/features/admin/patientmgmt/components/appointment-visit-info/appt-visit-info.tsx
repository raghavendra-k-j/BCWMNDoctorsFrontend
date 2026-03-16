import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace, commonNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
import { FileText, RefreshCw } from "lucide-react";
import { useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Spinner } from "@/ui/components/spinner";
import { Button } from "@/ui/components/button";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { useVisitApptStore } from "../visit-appt/store";

export function ApptVisitInfoView({ appt }: { appt: ApptDetails }) {
    return (
        <div className="space-y-6">
            <ApptInfoView appt={appt} />
            <MedicalRecordsListView apptId={appt.apptId} />
        </div>
    );
}

function ApptInfoView({ appt }: { appt: ApptDetails }) {
    const { t } = useTranslation([apptBaseNamespace, commonNamespace]);

    return (
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <ApptInfoItem label={t("labels.apptId", { ns: apptBaseNamespace })} value={formatHashedId(appt.apptId)} />
            <ApptInfoItem label={t("labels.apptClinicalCategory", { ns: apptBaseNamespace })} value={appt.clinicalCategory.name} />

            <ApptInfoItem label={t("labels.date", { ns: apptBaseNamespace })} value={formatDate(appt.slotInfo.startsAt)} />
            <ApptInfoItem label={t("labels.time", { ns: apptBaseNamespace })} value={formatTime(appt.slotInfo.startsAt)} />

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

function MedicalRecordsListView({ apptId }: { apptId: string }) {
    const store = useVisitApptStore();

    useEffect(() => {
        store.loadMedicalRecords(apptId);
    }, [apptId, store]);

    return (
        <Observer>
            {() => {
                const { medicalRecordsState } = store;

                if (medicalRecordsState.isLoading) {
                    return (
                        <div className="flex items-center justify-center py-4">
                            <Spinner className="size-5" />
                        </div>
                    );
                }

                if (medicalRecordsState.isError) {
                    return (
                        <AdminPageError
                            appError={medicalRecordsState.error}
                            onRetry={() => store.refreshMedicalRecords(apptId)}
                        />
                    );
                }

                if (!medicalRecordsState.isLoaded) {
                    return null;
                }

                const records = medicalRecordsState.value || [];

                if (records.length === 0) {
                    return null;
                }

                return (
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium text-secondary">Medical Records</h4>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => store.refreshMedicalRecords(apptId)}
                                title="Refresh records"
                            >
                                <RefreshCw className="size-4" />
                            </Button>
                        </div>
                        <div className="flex flex-col gap-2">
                            {records.map(record => (
                                <div key={record.medicalRecordId} className="flex items-center gap-2 text-sm border p-2 rounded-md bg-gray-50">
                                    <FileText className="h-4 w-4 text-secondary" />
                                    <span className="font-medium">{record.reportOriginalName || record.reportType}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
