import { formatFullName } from "@/core/utils/name";
import type { ApptDoctorInfo } from "@/domain/appt/models/appt-doctor-info";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import React from "react";
import { useTranslation } from "react-i18next";
import { ApptPersonInfo } from "./appt-person-info";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";

interface ApptDoctorInfoViewProps {
    doctorInfo: ApptDoctorInfo;
    trailing?: React.ReactNode;
}

/**
 * Displays doctor information including name, avatar, and speciality.
 */
export function ApptDoctorInfoView({ doctorInfo, trailing }: ApptDoctorInfoViewProps) {
    const { t } = useTranslation(apptBaseNamespace);

    const fullName = formatFullName(doctorInfo.firstName, doctorInfo.lastName);
    const avatarUrl = doctorInfo.showProfilePicture ? serverFileUrlSafe(doctorInfo.profilePictureUrl) : null;

    return (
        <ApptPersonInfo
            personId={String(doctorInfo.doctorId)}
            fullName={fullName}
            profilePictureUrl={avatarUrl}
            label={t("labels.doctorInfo", { ns: apptBaseNamespace })}
            subTitle={
                <div className="flex items-center gap-2">
                    <span className="text-sm text-secondary">{formatHashedId(doctorInfo.doctorId)}</span>
                    {doctorInfo.speciality && <Badge variant="secondary">{doctorInfo.speciality}</Badge>}
                </div>
            }
            trailing={trailing}
        />
    );
}