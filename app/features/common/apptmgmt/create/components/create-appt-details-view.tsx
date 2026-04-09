import { formatFullName } from "@/core/utils/name";
import { ApptCard, ApptCardHeader } from "@/features/common/apptmgmt/components/appt-card";
import { ApptPersonView } from "@/features/common/apptmgmt/components/appt-person-view";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { CalendarDays } from "lucide-react";
import { CreateApptDateInfoView } from "./create-app-date-info-view";

export interface CreateApptDetailsViewProps {
    doctorId: string;
    doctorSalutation: string | null;
    doctorFirstName: string;
    doctorLastName: string | null;
    doctorSpeciality: string | null;
    doctorProfilePictureUrl: string | null;
    patientId: string;
    patientSalutation: string | null;
    patientName: string;
    patientProfilePictureUrl: string | null;
    apptStartDate: Date;
    apptEndDate: Date;
    t: TFunction;
    className?: string;
}

export function CreateApptDetailsView({
    doctorId,
    doctorSalutation,
    doctorFirstName,
    doctorLastName,
    doctorSpeciality,
    doctorProfilePictureUrl,
    patientId,
    patientSalutation,
    patientName,
    patientProfilePictureUrl,
    apptStartDate,
    apptEndDate,
    t,
    className
}: CreateApptDetailsViewProps) {
    return (
        <ApptCard className={className}>
            <ApptCardHeader
                title={t("labels.apptDetails", { ns: apptBaseNamespace })}
                icon={CalendarDays}
                iconBgClass="bg-(--color-blue-soft)"
                iconColorClass="text-(--color-blue-on-soft)"
                headerFgClass="text-(--color-blue-on-soft)"
            />

            <div className="flex flex-col divide-y divide-default">
                <ApptPersonView
                    id={doctorId}
                    name={formatFullName(doctorFirstName, doctorLastName, doctorSalutation)}
                    imageUrl={doctorProfilePictureUrl}
                    typeLabel={t("labels.doctor", { ns: baseNamespace })}
                    subContent={doctorSpeciality ? <span className="text-sm text-secondary">{doctorSpeciality}</span> : null}
                />

                <ApptPersonView
                    id={patientId}
                    name={formatFullName(patientName, null, patientSalutation)}
                    imageUrl={patientProfilePictureUrl}
                    typeLabel={t("labels.patient", { ns: baseNamespace })}
                />

                <CreateApptDateInfoView
                    startsAt={apptStartDate}
                    endsAt={apptEndDate}
                    label={t("labels.apptDateTime", { ns: apptBaseNamespace })}
                />
            </div>
        </ApptCard>
    );
}