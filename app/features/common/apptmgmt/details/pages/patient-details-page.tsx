import { logger } from "@/core/utils/logger";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ApptPaymentInfoView } from "@/features/common/apptmgmt/components/appt-payment-info-view";
import { ConsultationDetails } from "@/features/common/apptmgmt/components/consulation-details";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { useApptId } from "@/features/common/apptmgmt/utils/use-appt-id";
import { VisitDetailsDialog } from "@/features/common/apptmgmt/visit-details";
import { useOptionalInAppMeetingStore } from "@/features/meeting/in-app";
import { useSessionStore } from "@/features/session/context";
import {
    PatientAppBarButton,
    PatientAppBarLeading,
    PatientAppBarTitle,
    PatientPageAppBar
} from "@/features/shared/components/patient-containers/page-appbar";
import { PatientPageContainer, PatientPageMain } from "@/features/shared/components/patient-containers/page-container";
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
import { ApptOverviewCard } from "../components/appt-overview-card";
import { ApptDetailsContext, ApptDetailsStore, useApptDetailsStore } from "../store";

//#region Main Page Component
// This is the patient page component linked to the router
export function PatientAppointmentDetailsPage() {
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
    }), [apptId, navigate, sessionStore, inAppMeetingStore, t]);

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
                                return <PatientPageLoader />;
                            case DataStatus.LOADED:
                                return <MainContentBody />;
                            case DataStatus.ERROR:
                                return (
                                    <PatientPageError
                                        appError={state.error}
                                        onRetry={() => store.loadAppointmentDetails()}
                                    />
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
                        onApptRescheduled={() => {
                            debugger;
                            logger.debug("onAppointmentRescheduled called");
                            store.onAppointmentRescheduled();
                        }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>

            {/* Visit Details Modal */}
            <Observer>
                {() => (store.isVisitDetailsDialogOpen && apptDetails.visitInfo) ? (
                    <VisitDetailsDialog
                        visitInfo={apptDetails.visitInfo}
                        onClose={() => store.setVisitDetailsDialogOpen(false)}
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
                                apptId={apptDetails.apptId}
                                consultationMode={apptDetails.consultationMode}
                                clinicalCategory={apptDetails.clinicalCategory}
                                apptType={apptDetails.apptType}
                                reason={apptDetails.reason}
                                symptoms={apptDetails.symptoms}
                                t={store.t}
                                totalAmount={apptDetails.paymentInfo?.totalAmount ?? null}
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
                    <div className="flex flex-col md:flex-row md:items-center md:gap-2">
                        <PatientAppBarTitle className="text-secondary font-medium">{t('apptDetails.pageTitle')}</PatientAppBarTitle>
                        <div className="flex items-center gap-2">
                            <span className="hidden md:inline text-secondary text-sm">/</span>
                            <span className="text-xs md:text-lg text-muted-foreground md:text-default font-normal md:font-semibold whitespace-nowrap">
                                {formatHashedId(store.apptId)}
                            </span>
                        </div>
                    </div>
                </PatientAppBarLeading>
            }
        />
    );
}
//#endregion

// Default export for React Router
export default PatientAppointmentDetailsPage;
