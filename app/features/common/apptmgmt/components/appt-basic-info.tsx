import { formatFullName } from "@/core/utils/name";
import type { ApptDoctorInfo } from "@/domain/appt/models/appt-doctor-info";
import type { ApptPatientInfo } from "@/domain/appt/models/appt-patient-info";
import type { ApptSlotInfo } from "@/domain/appt/models/appt-slot-info";
import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { ApptDateTimeView } from "@/features/common/apptmgmt/components/appt-date-time-view";
import { ApptDoctorView, ApptPatientView } from "@/features/common/apptmgmt/components/appt-person-view";
import { adminPatientDetailsRoute } from "@/features/shared/routes/admin-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";

type ApptBasicInfoProps = {
    slotInfo: ApptSlotInfo;
    patientInfo: ApptPatientInfo;
    doctorInfo: ApptDoctorInfo;
    lastRescheduleInfo: LastRescheduleInfo | null;
    actor: CurrentUser;
    onViewRescheduleHistory?: () => void;
};

/**
 * Displays basic appointment information: Date/Time, Patient, and Doctor.
 * Code Review: COMPLETED
 */
export function ApptBasicInfo({ slotInfo, patientInfo, doctorInfo, lastRescheduleInfo, actor, onViewRescheduleHistory }: ApptBasicInfoProps) {
    const patientDetailsLink = actor.isStaff
        ? buildRouteUrl(adminPatientDetailsRoute, { pathParams: { patientId: patientInfo.patientId } })
        : undefined;

    return (
        <div className="@container/appt-basic-info flex flex-col divide-y divide-default">
            {/* First Row: Date and Time */}
            <ApptDateTimeView
                startsAt={slotInfo.startsAt}
                endsAt={slotInfo.endsAt}
                lastRescheduleInfo={lastRescheduleInfo ?? undefined}
                onViewRescheduleHistory={onViewRescheduleHistory}
            />

            {/* Second Row: Patient and Doctor Info */}
            <div className="grid grid-cols-1 @2xl/appt-basic-info:grid-cols-2 divide-y @2xl/appt-basic-info:divide-y-0 @2xl/appt-basic-info:divide-x divide-default">
                <ApptPatientView
                    patientId={String(patientInfo.patientId)}
                    name={formatFullName(patientInfo.name, null, patientInfo.salutation)}
                    profilePictureUrl={patientInfo.profilePictureUrl}
                    detailsLink={patientDetailsLink}
                />

                <ApptDoctorView
                    doctorId={String(doctorInfo.doctorId)}
                    fullName={formatFullName(doctorInfo.firstName, doctorInfo.lastName, doctorInfo.salutation)}
                    speciality={doctorInfo.speciality}
                    profilePictureUrl={doctorInfo.showProfilePicture ? doctorInfo.profilePictureUrl : undefined}
                />
            </div>
        </div>
    );
}
