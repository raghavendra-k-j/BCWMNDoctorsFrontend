import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptCancellationSection } from "@/features/common/apptmgmt/components/appt-cancellation-section";import { ApptCompletedView } from "@/features/common/apptmgmt/components/appt-completed-view";import { ApptDateTimeView } from "@/features/common/apptmgmt/components/appt-date-time-view";
import { ApptDoctorInfoView } from "@/features/common/apptmgmt/components/appt-doctor-info-view";
import { ApptSlotExpiredView } from "@/features/common/apptmgmt/components/appt-slot-expired-view";
import { ApptStatusHeader, type ApptRenderStatusType } from "@/features/common/apptmgmt/components/appt-status-header";
import { ApptTentativeView } from "@/features/common/apptmgmt/components/appt-tentative-view";
import { apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { joinMeetingInNewTab } from "@/features/meeting/utils";
import { useNavigate } from "react-router";
import { useAppointmentDetailsStore } from "./store";

/**
 * Main overview card showing appointment status, doctor info, time, and actions.
 * Adapts display based on appointment status (tentative, confirmed, cancelled, completed).
 */
export function ApptOverviewCard() {
    const store = useAppointmentDetailsStore();
    const navigate = useNavigate();
    const apptDetails = store.apptDetails;
    const status = store.apptDetails.status;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;

    const statusType = getStatusType(status, isHoldExpired);

    const paymentDeadline = apptDetails.slotInfo.holdExpiresAt ?? new Date(Date.now() + 15 * 60 * 1000);
    const formattedDeadline = `${formatDate(paymentDeadline)} at ${formatTime(paymentDeadline)}`;

    const handlePayNow = () => {
        navigate(apptPgURL(store.appointmentId));
    };

    return (
        <div className="bg-surface rounded-(--card-radius) border border-default shadow-sm overflow-hidden">
            {statusType && <ApptStatusHeader status={statusType} t={store.t} />}
            {status.isTentative && isHoldExpired && (
                <ApptSlotExpiredView
                    totalAmount={apptDetails.paymentInfo?.totalAmount}
                    t={store.t}
                />
            )}
            {status.isTentative && !isHoldExpired && (
                <ApptTentativeView
                    paymentDeadline={paymentDeadline}
                    formattedDeadline={formattedDeadline}
                    totalAmount={apptDetails.paymentInfo?.totalAmount ?? 0}
                    onPayNow={handlePayNow}
                    t={store.t}
                />
            )}
            {status.isCancelled && (
                <ApptCancellationSection
                    cancellationInfo={apptDetails.cancellationInfo}
                    t={store.t}
                />
            )}
            {status.isCompleted && (
                <ApptCompletedView
                    t={store.t}
                />
            )}
            <ApptDoctorInfoView
                doctorInfo={apptDetails.doctorInfo}
            />
            <ApptDateTimeView
                startsAt={apptDetails.slotInfo.startsAt}
                endsAt={apptDetails.slotInfo.endsAt}
                lastRescheduleInfo={apptDetails.lastRescheduleInfo}
            />
            <ActionsSection />
        </div>
    );
}

/**
 * Maps appointment status flags to the corresponding status type string.
 */
function getStatusType(
    status: ReturnType<typeof useAppointmentDetailsStore>["apptDetails"]["status"],
    isHoldExpired: boolean
): ApptRenderStatusType | null {
    if (status.isTentative && isHoldExpired) return "slotExpired";
    if (status.isConfirmed) return "confirmed";
    if (status.isCompleted) return "completed";
    if (status.isCancelled) return "cancelled";
    if (status.isTentative) return "tentative";
    return null;
}

/** Action buttons for tentative/confirmed appointments. */
function ActionsSection() {
    const store = useAppointmentDetailsStore();
    const { t } = store;
    const status = store.apptDetails.status;
    const meetingDetails = store.apptDetails.meetingDetails;
    const isHoldExpired = store.apptDetails.slotInfo.isHoldExpired === true;
    const navigate = useNavigate();

    // Show actions for tentative (not expired), confirmed, and completed appointments
    const showActions = (status.isTentative && !isHoldExpired) || status.isConfirmed || status.isCompleted;
    if (!showActions) return null;

    // Get patient participant credentials for meeting join (patient user type)
    const participant = meetingDetails?.patientParticipant;

    const handleJoinMeeting = () => {
        if (meetingDetails?.apptMeetingId && participant) {
            joinMeetingInNewTab(meetingDetails.meetingUid, {
                participantId: participant.meetingParticipantId,
                password: participant.password ?? ''
            });
        }
    };

    const handleReschedule = () => {
        store.setRescheduleDialogOpen(true);
    };

    const handleCancel = () => {
        store.setCancelDialogOpen(true);
    };

    // Only show join meeting button for confirmed appointments
    const canJoinMeeting = status.isConfirmed && meetingDetails && participant;
    // Only show reschedule/cancel buttons for tentative and confirmed appointments
    const canReschedule = status.isTentative || status.isConfirmed;
    const canCancel = status.isTentative || status.isConfirmed;

    return (
        <ApptActionsView
            canJoinMeeting={canJoinMeeting}
            canReschedule={canReschedule}
            canCancel={canCancel}
            onJoinMeeting={handleJoinMeeting}
            onReschedule={handleReschedule}
            onCancel={handleCancel}
            t={t}
        />
    );
}

