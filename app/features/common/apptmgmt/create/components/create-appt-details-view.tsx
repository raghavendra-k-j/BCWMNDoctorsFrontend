import { formatFullName } from "@/core/utils/name";
import { ApptCard, ApptCardHeader } from "@/features/common/apptmgmt/components/appt-card";
import { ApptDoctorView, ApptPatientView } from "@/features/common/apptmgmt/components/appt-person-view";
import { apptBaseNamespace } from "@/i18n/namespaces";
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
            />

            <div className="flex flex-col divide-y divide-default">
                <ApptDoctorView
                    doctorId={doctorId}
                    fullName={formatFullName(doctorFirstName, doctorLastName, doctorSalutation)}
                    speciality={doctorSpeciality}
                    profilePictureUrl={doctorProfilePictureUrl}
                />

                <ApptPatientView
                    patientId={patientId}
                    name={patientName}
                    profilePictureUrl={patientProfilePictureUrl}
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
