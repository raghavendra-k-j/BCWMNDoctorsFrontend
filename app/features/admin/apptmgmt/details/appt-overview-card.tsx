import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import { ApptCancellationSection } from "@/features/common/apptmgmt/components/appt-cancellation-section";
import { ApptCompletedView } from "@/features/common/apptmgmt/components/appt-completed-view";
import { ApptSlotExpiredView } from "@/features/common/apptmgmt/components/appt-slot-expired-view";
import { ApptStatusHeader, type ApptRenderStatusType } from "@/features/common/apptmgmt/components/appt-status-header";
import { ApptTentativeView } from "@/features/common/apptmgmt/components/appt-tentative-view";
import { apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { joinMeetingURL } from "@/features/meeting/utils";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptCard, ApptCardHeader } from "@/features/common/apptmgmt/components/appt-card";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { Calendar, RefreshCw } from "lucide-react";
import { useNavigate } from "react-router";
import { ApptDateInfo } from "../components/appt-date-info";
import { DoctorInfoItemView } from "../components/doctor-info-item-view";
import { PatientInfoItemView } from "../components/patient-info-item-view";
import { useApptDetailsStore } from "./context";


/**
 * Main overview card showing appointment status, patient/doctor info, time, and actions.
 * Adapts display based on appointment status (tentative, confirmed, cancelled, completed).
 */
export function ApptOverviewCard({ className }: { className?: string }) {
    const store = useApptDetailsStore();
    const navigate = useNavigate();
    const apptDetails = store.apptDetails;
    const status = apptDetails.status;
    const isHoldExpired = apptDetails.slotInfo.isHoldExpired === true;

    const statusType = getStatusType(status, isHoldExpired);

    const paymentDeadline = apptDetails.slotInfo.holdExpiresAt ?? new Date(Date.now() + 15 * 60 * 1000);
    const formattedDeadline = `${formatDate(paymentDeadline)} at ${formatTime(paymentDeadline)}`;

    const handlePayNow = () => {
        navigate(apptPgURL(store.apptId!));
    };

    const inAppMeetingStore = useInAppMeetingStore();
    const meetingDetails = apptDetails.meetingDetails;
    const participant = meetingDetails?.participants?.[0];
    const canJoinMeeting = status.isConfirmed && !!meetingDetails && !!participant;

    const handleJoinInNewTab = () => {
        if (!meetingDetails || !participant) return;
        const meetingUrl = joinMeetingURL(meetingDetails.apptMeetingId, {
            participantId: participant.meetingParticipantId,
            password: participant.password ?? ''
        });
        window.open(meetingUrl, "_blank");
    };

    const handleJoinInApp = () => {
        if (!meetingDetails || !participant) return;
        inAppMeetingStore.joinMeeting({
            meetingLink: meetingDetails.apptMeetingId,
            participantId: participant.meetingParticipantId,
            password: participant.password ?? ''
        });
    };

    return (
        <ApptCard className={cn("overflow-hidden", className)}>
            {/* Status Header */}
            {statusType && <ApptStatusHeader status={statusType} t={store.t} />}
            
            {/* Status-specific sections */}
            {status.isTenative && isHoldExpired && (
                <ApptSlotExpiredView
                    totalAmount={apptDetails.paymentInfo?.totalAmount}
                    t={store.t}
                />
            )}
            {status.isTenative && !isHoldExpired && (
                <ApptTentativeView
                    paymentDeadline={paymentDeadline}
                    formattedDeadline={formattedDeadline}
                    totalAmount={apptDetails.paymentInfo?.totalAmount ?? 0}
                    onPayNow={handlePayNow}
                    t={store.t}
                />
            )}
            {status.isCancelled && apptDetails.cancellationInfo && (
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

            {/* Header */}
            <ApptCardHeader 
                title={store.t('labels.apptDetails')}
                icon={Calendar}
            />

            {/* Content */}
            <div className="divide-y divide-default">
                {/* Date & Time */}
                <ApptDateInfo
                    startsAt={apptDetails.slotInfo.startsAt}
                    endsAt={apptDetails.slotInfo.endsAt}
                    label={store.t('labels.datetime')}
                    trailing={apptDetails.lastRescheduleInfo && (
                        <Badge variant="secondary" className="gap-1">
                            <RefreshCw className="size-3" />
                            {apptDetails.lastRescheduleInfo.totalRescheduleCount > 1
                                ? store.t('labels.lastReschedule.badgeCount', { count: apptDetails.lastRescheduleInfo.totalRescheduleCount })
                                : store.t('labels.lastReschedule.badge')
                            }
                        </Badge>
                    )}
                    expandableContent={null}
                    lastRescheduleInfo={apptDetails.lastRescheduleInfo ?? undefined}
                    showMoreLabel={store.t('labels.lastReschedule.showDetails')}
                    showLessLabel={store.t('labels.lastReschedule.hideDetails')}
                />

                {/* Patient Info */}
                <PatientInfoItemView
                    patientId={apptDetails.patientInfo.patientId}
                    name={apptDetails.patientInfo.name}
                    phone={apptDetails.patientInfo.phone}
                    email={apptDetails.patientInfo.email}
                    profilePicUrl={apptDetails.patientInfo.profilePictureUrl}
                />

                {/* Doctor Info */}
                <DoctorInfoItemView
                    doctorId={apptDetails.doctorInfo.doctorId}
                    fullName={formatFullName(apptDetails.doctorInfo.firstName, apptDetails.doctorInfo.lastName)}
                    profilePictureUrl={apptDetails.doctorInfo.profilePictureUrl}
                    specialization={apptDetails.doctorInfo.speciality}
                />
            </div>

            {/* Actions Section */}
            {(status.isTenative || status.isConfirmed) && (
                <div className="border-t border-default">
                    <ApptActionsView
                        canJoinMeeting={canJoinMeeting}
                        onJoinMeetingInApp={handleJoinInApp}
                        onJoinMeetingInNewTab={handleJoinInNewTab}
                        
                        canReschedule={store.showReschedule}
                        onReschedule={() => store.setRescheduleDialogOpen(true)}
                        
                        canCancel={store.showCancel}
                        onCancel={() => store.setCancelDialogOpen(true)}
                        
                        t={store.t}
                        isPatientView={false}
                    />
                </div>
            )}
        </ApptCard>
    );
}

/**
 * Maps appointment status flags to the corresponding status type string.
 */
function getStatusType(
    status: ReturnType<typeof useApptDetailsStore>["apptDetails"]["status"],
    isHoldExpired: boolean
): ApptRenderStatusType | null {
    if (status.isTenative && isHoldExpired) return "slotExpired";
    if (status.isConfirmed) return "confirmed";
    if (status.isCompleted) return "completed";
    if (status.isCancelled) return "cancelled";
    if (status.isTenative) return "tentative";
    return null;
}


