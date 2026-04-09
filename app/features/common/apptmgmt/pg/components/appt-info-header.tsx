import { formatFullName } from "@/core/utils/name";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
import { useApptPgStore } from "../store";

function InfoRow({ label, value, mono, truncate }: {
    label: string;
    value: string;
    mono?: boolean;
    truncate?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-secondary">{label}</span>
            <span className={`text-sm font-medium text-default${mono ? " font-mono" : ""}${truncate ? " truncate" : ""}`}>
                {value}
            </span>
        </div>
    );
}

export function ApptInfoHeader() {
    const { t } = useTranslation(apptBaseNamespace);
    const store = useApptPgStore();
    const apptDetails = store.apptDetails;
    const patientInfo = apptDetails.patientInfo;
    const doctorInfo = apptDetails.doctorInfo;
    const doctorName = formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation);
    const patientName = formatFullName(patientInfo.name, null, patientInfo.salutation);
    return (
        <div className="px-4 py-3 bg-neutral-50 border-b border-default space-y-1.5">
            <InfoRow label={t("labels.apptId")} value={formatHashedId(apptDetails.apptId)} mono />
            <InfoRow label={t("labels.patient")} value={patientName} truncate />
            <InfoRow label={t("labels.doctor")} value={doctorName} truncate />
        </div>
    );
}