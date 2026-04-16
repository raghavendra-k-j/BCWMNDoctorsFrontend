import { formatFullName } from "@/core/utils/name";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { TruncatedText } from "@/ui/components/truncated-text";
import { useTranslation } from "react-i18next";
import { useApptPgStore } from "../store";

function InfoRow({ label, value, mono, truncate, lines }: {
    label: string;
    value: string;
    mono?: boolean;
    truncate?: boolean;
    lines?: number;
}) {
    return (
        <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-secondary">{label}</span>
            {lines ? (
                <TruncatedText lines={lines} showInTooltip={false} className="text-sm font-medium text-default text-right">
                    {value}
                </TruncatedText>
            ) : (
                <span className={`text-sm font-medium text-default${mono ? " font-mono" : ""}${truncate ? " truncate" : ""}`}>
                    {value}
                </span>
            )}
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
            <InfoRow label={t("labels.patient")} value={patientName} lines={3} />
            <InfoRow label={t("labels.doctor")} value={doctorName} lines={3} />
        </div>
    );
}