import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace, commonNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
import { FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { queryMedicalRecords } from "@/domain/medical-records/services/medical-records-service";
import type { MedicalRecordListItem } from "@/domain/medical-records/models/medical-records-query-models";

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
    const [records, setRecords] = useState<MedicalRecordListItem[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!apptId) return;

        const fetchRecords = async () => {
            setLoading(true);
            // Assuming apptId is a string representation of a number, we parse it. 
            // If it can be non-numeric string (e.g. UUID), this needs adjustment based on API expectation.
            // The schema expects number for apptId, so we parse it.
            const result = await queryMedicalRecords({ apptId: apptId, pageNumber: 0, pageSize: 100 });
            if (result.isData()) {
                setRecords(result.data.content);
            }
            setLoading(false);
        };

        fetchRecords();
    }, [apptId]);

    if (loading) return <div className="text-xs text-secondary">Loading records...</div>;
    if (records.length === 0) return null;

    return (
        <div className="space-y-2">
            <h4 className="text-sm font-medium text-secondary">Medical Records</h4>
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
}
