import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptBasicInfo } from "@/features/common/apptmgmt/components/appt-basic-info";
import { ApptCard } from "@/features/common/apptmgmt/components/appt-card";
import { ApptExpiredView } from "@/features/common/apptmgmt/components/appt-expired-view";
import {
    ApptCancellationSection,
    ApptSlotExpiredView,
    ApptTentativeView
} from "@/features/common/apptmgmt/components/appt-state-views";
import { ApptStatusHeader } from "@/features/common/apptmgmt/components/appt-status-header";
import { useApptDetailsStore } from "../store";

//#region Appt Overview Card
export function ApptOverviewCard({ className }: { className?: string }) {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const computedApptStatus = store.computedApptStatus;

    return (
        <ApptCard className={className}>
            {/* Status Header */}
            <ApptStatusHeader
                status={computedApptStatus}
                t={store.t}
            />

            {/* Reservation Expired */}
            {computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED && (
                <ApptSlotExpiredView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    t={store.t}
                />
            )}

            {/* Appointment Expired */}
            {computedApptStatus === ApptComputedStatus.EXPIRED && (
                <ApptExpiredView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    t={store.t}
                />
            )}

            {/* Awaiting Confirmation */}
            {computedApptStatus === ApptComputedStatus.AWAITING_CONFIRMATION && (
                <ApptTentativeView
                    actor={store.actor}
                    patientId={apptDetails.patientInfo.patientId}
                    appointmentId={store.apptId}
                    holdExpiresAt={apptDetails.slotInfo.holdExpiresAt!}
                    totalAmount={apptDetails.paymentInfo?.totalAmount!}
                    t={store.t}
                />
            )}

            {/* Cancelled */}
            {computedApptStatus === ApptComputedStatus.CANCELLED && (
                <ApptCancellationSection
                    cancellationInfo={apptDetails.cancellationInfo!}
                    t={store.t}
                    actor={store.actor}
                />
            )}

            {/* Basic Info: Date, Doctor, Patient */}
            <ApptBasicInfo
                slotInfo={apptDetails.slotInfo}
                patientInfo={apptDetails.patientInfo}
                doctorInfo={apptDetails.doctorInfo}
                lastRescheduleInfo={apptDetails.lastRescheduleInfo}
                actor={store.actor}
            />

            {/* Actions Section */}
            <ApptActionsView
                status={apptDetails.status}
                actor={store.actor}
                doctorId={apptDetails.doctorInfo.doctorId}
                patientId={apptDetails.patientInfo.patientId}
                meetingDetails={apptDetails.meetingDetails}
                consultationMode={apptDetails.consultationMode}
                hasVisitInfo={!!apptDetails.visitInfo}
                isSlotExpired={computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED}
                isApptExpired={computedApptStatus === ApptComputedStatus.EXPIRED}
                onJoinMeetingInApp={store.inAppMeetingStore ? () => store.joinMeetingInApp() : undefined}
                onViewVisit={() => store.viewVisit()}
                onReschedule={() => store.setRescheduleDialogOpen(true)}
                onCancel={() => store.setCancelDialogOpen(true)}
                onComplete={() => store.setCompleteDialogOpen(true)}
                t={store.t}
            />
        </ApptCard>
    );
}
//#endregion