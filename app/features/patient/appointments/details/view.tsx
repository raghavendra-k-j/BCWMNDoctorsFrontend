import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ApptActionsView } from "@/features/common/apptmgmt/components/appt-actions-view";
import { ApptBasicInfo } from "@/features/common/apptmgmt/components/appt-basic-info";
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
import { useApptId } from "@/features/common/apptmgmt/utils/use-appt-id";
import { useOptionalInAppMeetingStore } from "@/features/meeting/in-app";
import { useSessionStore } from "@/features/session/context";
import {
    PatientAppBarButton,
    PatientAppBarLeading,
    PatientAppBarTitle,
    PatientPageAppBar
} from "@/features/shared/components/patient-containers/page-appbar";
import { PatientCenteredMain, PatientPageContainer, PatientPageMain } from "@/features/shared/components/patient-containers/page-container";
import { PatientPageError } from "@/features/shared/components/states/patient-page-error";
import { PatientPageLoader } from "@/features/shared/components/states/patient-page-loader";
import { patientAppointmentListRoute } from "@/features/shared/routes/patient-routes";
import { navigateBackOrFallback } from "@/features/shared/utils/nav-util";
import { apptBaseNamespace, baseNamespace, patientApptNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApptDetailsContext, ApptDetailsStore, useApptDetailsStore } from "./store";


//#region Main View
// Code Review: COMPLETED
export default function AppointmentDetailsView() {
    const apptId = useApptId();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const inAppMeetingStore = useOptionalInAppMeetingStore();
    const { t } = useTranslation([patientApptNamespace, apptBaseNamespace, baseNamespace]);

    const store = useMemo(() => new ApptDetailsStore({
        apptId: apptId,
        navigate: navigate,
        sessionStore: sessionStore,
        inAppMeetingStore: inAppMeetingStore,
        t: t
    }), [apptId, navigate, sessionStore, inAppMeetingStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ApptDetailsContext.Provider value={store}>
            <PatientPageContainer scrollable={false}>
                <ApptDetailsPageHeader />
                <Observer>
                    {() => {
                        const state = store.initDataState;
                        switch (state.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return (
                                    <PatientCenteredMain>
                                        <PatientPageLoader />
                                    </PatientCenteredMain>
                                );
                            case DataStatus.LOADED:
                                return <MainContentBody />;
                            case DataStatus.ERROR:
                                return (
                                    <PatientCenteredMain>
                                        <PatientPageError
                                            appError={state.error}
                                            onRetry={() => store.loadAppointmentDetails()}
                                        />
                                    </PatientCenteredMain>
                                );
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </PatientPageContainer>
        </ApptDetailsContext.Provider>
    );
}
//#endregion


//#region MainContentBody
// Code Review: COMPLETED
function MainContentBody() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;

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
            <PatientPageMain scrollable={true} className="p-4 @container/appt-details">
                <div className="w-full max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 @4xl/appt-details:grid-cols-12 gap-6">

                        {/* Overview and Consultation Details */}
                        <div className="flex flex-col gap-6 @4xl/appt-details:col-span-7">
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
                </div>
            </PatientPageMain>
        </>
    );
}
//#endregion


//#region Appointment Details Page Header
// Code Review: COMPLETED
function ApptDetailsPageHeader() {
    const store = useApptDetailsStore();
    const navigate = useNavigate();
    const { t } = store;

    return (
        <PatientPageAppBar
            leading={
                <PatientAppBarLeading>
                    <PatientAppBarButton
                        icon={ArrowLeft}
                        onClick={() => navigateBackOrFallback(navigate, patientAppointmentListRoute)}
                        tooltip={t('actions.back', { ns: baseNamespace })}
                    />
                    <PatientAppBarTitle>{t('apptDetails.pageTitle')}</PatientAppBarTitle>
                </PatientAppBarLeading>
            }
        />
    );
}
//#endregion


//#region Appt Overview Card
// Code Review: COMPLETED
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
                />
            )}

            {/* Basic Info: Date, Doctor, Patient */}
            <ApptBasicInfo
                slotInfo={apptDetails.slotInfo}
                patientInfo={apptDetails.patientInfo}
                doctorInfo={apptDetails.doctorInfo}
                lastRescheduleInfo={apptDetails.lastRescheduleInfo}
                onViewRescheduleDetails={() => store.setRescheduleDetailsDialogOpen(true)}
            />

            {/* Actions Section */}
            <div className="border-t border-default">
                <ApptActionsView
                    status={apptDetails.status}
                    actor={store.actor}
                    doctorId={apptDetails.doctorInfo.doctorId}
                    patientId={apptDetails.patientInfo.patientId}
                    meetingDetails={apptDetails.meetingDetails}
                    consultationMode={apptDetails.consultationMode}
                    visitId={apptDetails.visitId}
                    cancellationInfo={apptDetails.cancellationInfo}
                    onJoinMeetingInApp={store.inAppMeetingStore ? () => store.joinMeetingInApp() : undefined}
                    onViewVisit={() => store.viewVisit()}
                    onViewCancellation={() => store.setCancellationDetailsDialogOpen(true)}
                    onReschedule={() => store.setRescheduleDialogOpen(true)}
                    onCancel={() => store.setCancelDialogOpen(true)}
                    t={store.t}
                />
            </div>
        </ApptCard>
    );
}
//#endregion