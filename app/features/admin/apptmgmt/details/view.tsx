import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptCard } from "@/features/common/apptmgmt/components/appt-card";
import {
    ApptCancellationSection,
    ApptSlotExpiredView,
    ApptTentativeView
} from "@/features/common/apptmgmt/components/appt-state-views";
import { ApptStatusHeader } from "@/features/common/apptmgmt/components/appt-status-header";
import { ConsultationDetails } from "@/features/common/apptmgmt/components/consulation-details";
import { ApptPaymentInfoView } from "@/features/common/apptmgmt/components/appt-payment-info-view";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { cn } from "@/ui/utils/cn";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { ApptBasicInfo } from "../../../common/apptmgmt/components/appt-basic-info";
import { useApptDetailsStore } from "./store";


//#region Main View Component
// This is the reusable appointment details view that can be embedded in pages
export function AppointmentDetailsView() {
    const store = useApptDetailsStore();

    return (
        <Observer>
            {() => {
                const state = store.initDataState;
                switch (state.state) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <AdminPageLoader />;
                    case DataStatus.LOADED:
                        return <MainContentBody />;
                    case DataStatus.ERROR:
                        return <AdminContainer scrollable>
                            <AdminPageError
                                appError={state.error}
                                onRetry={() => store.loadAppointmentDetails()}
                            />
                        </AdminContainer>;
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}
//#endregion


//#region MainContentBody
function MainContentBody() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const isFreeAppt = apptDetails.isFreeAppointment;

    return (
        <>
            {/* Cancel Modal */}
            <Observer>
                {() => store.isCancelDialogOpen ? (
                    <CancelAppointmentDialog
                        appointmentId={apptDetails.apptId}
                        onAppointmentCancelled={() => { store.onAppointmentCancelled(); }}
                        onClose={() => store.setCancelDialogOpen(false)}
                    />
                ) : null}
            </Observer>

            {/* Reschedule Modal */}
            <Observer>
                {() => store.resheduleDialogOpen ? (
                    <RescheduleAppointmentModel
                        apptId={apptDetails.apptId}
                        onApptRescheduled={() => { store.onAppointmentRescheduled(); }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>



            {/* Main Content */}
            <AdminContainer className="p-6 @container/appt-details">
                <div className="grid grid-cols-1 @4xl/appt-details:grid-cols-12 gap-6">

                    {/* Overview and Consultation Details */}
                    <div className={cn(
                        "flex flex-col gap-6",
                        "@4xl/appt-details:col-span-7"
                    )}>
                        <ApptOverviewCard />
                        <ConsultationDetails
                            clinicalCategory={apptDetails.clinicalCategory}
                            apptType={apptDetails.apptType}
                            reason={apptDetails.reason}
                            symptoms={apptDetails.symptoms}
                            t={store.t}
                        />
                    </div>

                    {/* Payment Details */}
                    <ApptPaymentInfoView
                        apptId={store.apptId}
                        paymentInfo={apptDetails.paymentInfo}
                        computedPaymentStatus={store.computedPaymentStatus}
                        computedPaymentStatusCategory={store.computedPaymentStatusCategory}
                        actorType={store.actor.userType}
                        onPaymentReconciled={() => store.loadAppointmentDetails()}
                        t={store.t}
                        className="@4xl/appt-details:col-span-5 self-start"
                    />
                </div>
            </AdminContainer>
        </>
    );
}
//#endregion


//#region Appt Overview Card
function ApptOverviewCard({ className }: { className?: string }) {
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
                onViewRescheduleDetails={() => store.setRescheduleDetailsDialogOpen(true)}
            />

            {/* Actions Section */}
            <ApptActionsView
                status={apptDetails.status}
                actor={store.actor}
                doctorId={apptDetails.doctorInfo.doctorId}
                patientId={apptDetails.patientInfo.patientId}
                meetingDetails={apptDetails.meetingDetails}
                consultationMode={apptDetails.consultationMode}
                visitId={apptDetails.visitId}
                isSlotExpired={computedApptStatus === ApptComputedStatus.RESERVATION_EXPIRED}
                onJoinMeetingInApp={() => store.joinMeetingInApp()}
                onViewVisit={() => store.viewVisit()}
                onReschedule={() => store.setRescheduleDialogOpen(true)}
                onCancel={() => store.setCancelDialogOpen(true)}
                t={store.t}
            />
        </ApptCard>
    );
}
//#endregion
