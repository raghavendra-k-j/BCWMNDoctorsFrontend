import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import type { ApptPatientInfo } from "@/domain/appt/models/appt-patient-info";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { useTranslation } from "react-i18next";
import { ApptPersonInfo } from "./appt-person-info";

interface ApptPatientInfoViewProps {
    patientInfo: ApptPatientInfo;
}

/**
 * Displays patient information including name, ID, and contact details.
 */
export function ApptPatientInfoView({ patientInfo }: ApptPatientInfoViewProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const details = [
        { key: 'phone', label: t("labels.phone", { ns: apptBaseNamespace }), value: formatPhoneSafe(patientInfo.phone) ?? '' },
        { key: 'email', label: t("labels.email", { ns: apptBaseNamespace }), value: patientInfo.email ?? '' },
    ].filter(detail => detail.value);

    return (
        <ApptPersonInfo
            personId={patientInfo.patientId}
            fullName={patientInfo.name}
            profilePictureUrl={serverFileUrlSafe(patientInfo.profilePictureUrl)}
            label={t("labels.patient", { ns: apptBaseNamespace })}
            subTitle={<div className="text-sm text-secondary">{t("labels.patientId", { ns: apptBaseNamespace })}: {formatHashedId(patientInfo.patientId)}</div>}
            details={details}
        />
    );
}