import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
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
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { useApptId } from "@/features/patient/details/utils";
import { useSessionStore } from "@/features/session/context";
import { AdminBackButton } from "@/features/shared/components/admin-containers/admin-app-bar";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminHeaderContainer, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canViewAppt } from "@/features/shared/permissions/appt-permissions";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { DataStatus } from "@/ui/utils/data-state";
import { CalendarCheck } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApptBasicInfo } from "../../../common/apptmgmt/components/appt-basic-info";
import { ApptDetailsContext, ApptDetailsStore, useApptDetailsStore } from "./store";


//#region Main View
// Code Review: COMPLETED
export default function AppointmentDetailsView() {
    const apptId = useApptId();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();

    if (!canViewAppt(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    const inAppMeetingStore = useInAppMeetingStore();
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);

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
            <AdminMain>
                <ApptDetailsPageHeader />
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
            </AdminMain>
        </ApptDetailsContext.Provider>
    );
}
//#endregion


//#region MainContentBody
// Code Review: COMPLETED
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










//#region Appointment Details Header
// Code Review: COMPLETED
function ApptDetailsPageHeader() {
    const store = useApptDetailsStore();
    const { t } = store;
    return (
        <AdminHeaderContainer>
            <AdminTitleGroup>
                <AdminBackButton
                    to={adminAppointmentsListRoute}
                />
                <AdminPageCrumb
                    title={t('pageBreadCrumbs.rootPage')}
                    variant="inactive"
                    to={adminAppointmentsListRoute}
                    icon={CalendarCheck}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={formatHashedId(store.apptId)}
                    variant="active"
                />
            </AdminTitleGroup>
        </AdminHeaderContainer>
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
                    onJoinMeetingInApp={() => store.joinMeetingInApp()}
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


