import { formatFullName } from "@/core/utils/name";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import { computeApptComputedStatus } from "@/domain/appt/utils/appt-common-utils";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptDateTimeView } from "@/features/common/apptmgmt/components/appt-date-time-view";
import { ApptDoctorView } from "@/features/common/apptmgmt/components/appt-person-view";
import {
    ApptCancellationSection,
    ApptSlotExpiredView,
    ApptTentativeView
} from "@/features/common/apptmgmt/components/appt-state-views";
import { ApptStatusHeader } from "@/features/common/apptmgmt/components/appt-status-header";
import { apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { useSessionStore } from "@/features/session/context";
import { useNavigate } from "react-router";
import { useAppointmentDetailsStore } from "./store";

/**
 * Main overview card showing appointment status, doctor info, time, and actions.
 * Adapts display based on appointment status (tentative, confirmed, cancelled, completed).
 */
export function ApptOverviewCard() {
    const store = useAppointmentDetailsStore();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const apptDetails = store.apptDetails;
    const status = store.apptDetails.status;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;
    
    // Status Type for Header
    const computedApptStatus = computeApptComputedStatus(status, isHoldExpired);

    return (
        <div className="bg-surface rounded-(--card-radius) border border-default shadow-sm overflow-hidden">
            {computedApptStatus && <ApptStatusHeader status={computedApptStatus} t={store.t} />}
            {computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED && (
                <ApptSlotExpiredView
                    actor={sessionStore.currentUser}
                    patientId={apptDetails.patientInfo.patientId}
                    t={store.t}
                />
            )}
            {computedApptStatus === ApptComputedStatus.AWAITING_CONFIRMATION && (
                <ApptTentativeView
                    actor={sessionStore.currentUser}
                    patientId={apptDetails.patientInfo.patientId}
                    appointmentId={store.appointmentId}
                    holdExpiresAt={apptDetails.slotInfo.holdExpiresAt!}
                    totalAmount={apptDetails.paymentInfo?.totalAmount ?? 0}
                    t={store.t}
                />
            )}
            {computedApptStatus === ApptComputedStatus.CANCELLED && (
                <ApptCancellationSection
                    cancellationInfo={apptDetails.cancellationInfo!}
                    t={store.t}
                />
            )}
            {computedApptStatus === ApptComputedStatus.COMPLETED && (
                null
            )}
            <ApptDoctorView
                doctorId={String(apptDetails.doctorInfo.doctorId)}
                fullName={formatFullName(apptDetails.doctorInfo.firstName, apptDetails.doctorInfo.lastName)}
                speciality={apptDetails.doctorInfo.speciality}
                profilePictureUrl={apptDetails.doctorInfo.profilePictureUrl}
            />
            <ApptDateTimeView
                startsAt={apptDetails.slotInfo.startsAt}
                endsAt={apptDetails.slotInfo.endsAt}
                lastRescheduleInfo={apptDetails.lastRescheduleInfo ?? undefined}
            />
            <ActionsSection />
        </div>
    );
}



/** Action buttons for tentative/confirmed appointments. */
function ActionsSection() {
    const store = useAppointmentDetailsStore();
    const sessionStore = useSessionStore();
    const { t } = store;
    const status = store.apptDetails.status;
    const meetingDetails = store.apptDetails.meetingDetails;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;
    const navigate = useNavigate();

    // Show actions for tentative (not expired), confirmed, and completed appointments
    const showActions = (status.isTentative && !isHoldExpired) || status.isConfirmed || status.isCompleted;
    if (!showActions) return null;

    const handleReschedule = () => {
        store.setRescheduleDialogOpen(true);
    };

    const handleCancel = () => {
        store.setCancelDialogOpen(true);
    };

    return (
        <ApptActionsView
            status={status}
            actor={sessionStore.currentUser!}
            doctorId={store.apptDetails.doctorInfo.doctorId}
            meetingDetails={store.apptDetails.meetingDetails}
            consultationMode={store.apptDetails.consultationMode}
            patientId={store.apptDetails.patientInfo.patientId}
            visitId={store.apptDetails.visitId}
            cancellationInfo={store.apptDetails.cancellationInfo}
            
            onReschedule={handleReschedule}
            onCancel={handleCancel}
            
            t={t}
        />
    );
}

