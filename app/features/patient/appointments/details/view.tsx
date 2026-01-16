import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { apptPgURL } from "@/features/common/apptmgmt/pg/utils";
import { ApptPgView } from "@/features/common/apptmgmt/pg/view";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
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
import {
    Dialog,
    DialogContent
} from "@/ui/components/dialog/dialog";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { ApptOverviewCard, ConsulationDetailsView, PaymentDetailsCard } from "./components";
import { AppointmentDetailsContext, AppointmentDetailsStore, useAppointmentDetailsStore } from "./store";

export default function AppointmentDetailsView() {
    const { appointmentId } = useParams<{ appointmentId: string }>();
    if (!appointmentId) {
        throw new Error("AppointmentDetailsView must be used with an appointmentId param");
    }

    const { t } = useTranslation([patientApptNamespace, baseNamespace, apptBaseNamespace]);
    const store = useMemo(() => new AppointmentDetailsStore({
        appointmentId: appointmentId,
        t: t
    }), [appointmentId]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AppointmentDetailsContext.Provider value={store}>
            <Observer>
                {() => {
                    const initDataState = store.initDataState;
                    switch (initDataState.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return (<PatientCenteredMain>
                                <PatientPageLoader />
                            </PatientCenteredMain>);
                        case DataStatus.LOADED:
                            return (<LoadedView />);
                        case DataStatus.ERROR:
                            return (
                                <PatientCenteredMain>
                                    <PatientPageError
                                        appError={initDataState.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                </PatientCenteredMain>
                            );
                        default:
                            return null;
                    }
                }}
            </Observer>
        </AppointmentDetailsContext.Provider>
    );
}

function LoadedView() {
    const store = useAppointmentDetailsStore();
    const t = store.t;

    return (
        <PatientPageContainer scrollable={false}>
            <ApptDetailsAppBar />
            <PatientPageMain scrollable={true}>
                <div className="w-full max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        {/* Left column: Overview + Consultation Details */}
                        <div className="lg:col-span-2 space-y-4">
                            <ApptOverviewCard />
                            <ConsulationDetailsView />
                        </div>

                        {/* Right column: Payment Details */}
                        <div className="lg:col-span-1">
                            <PaymentDetailsCard />
                        </div>
                    </div>
                </div>
            </PatientPageMain>

            {/* Cancel Dialog */}
            <Observer>
                {() => {
                    if (!store.isCancelDialogOpen) {
                        return null;
                    }
                    return (
                        <CancelAppointmentDialog
                            appointmentId={store.appointmentId}
                            onAppointmentCancelled={() => store.onApptCancelled()}
                            onClose={() => store.setCancelDialogOpen(false)}
                        />
                    );
                }}
            </Observer>

            {/* Reschedule Dialog */}
            <Observer>
                {() => {
                    if (!store.isRescheduleDialogOpen) {
                        return null;
                    }
                    return (
                        <RescheduleAppointmentModel
                            apptId={store.appointmentId}
                            onApptRescheduled={() => store.onApptRescheduled()}
                            onClose={() => store.setRescheduleDialogOpen(false)}
                        />
                    );
                }}
            </Observer>

            {/* Payment Dialog */}
            <Observer>
                {() => {
                    if (!store.isPaymentDialogOpen) {
                        return null;
                    }
                    return (
                        <Dialog
                            open={store.isPaymentDialogOpen}
                            onOpenChange={(open) => store.setPaymentDialogOpen(open)}
                        >
                            <DialogContent className="sm:max-w-md">
                                <ApptPgView
                                    appointmentId={store.appointmentId}
                                    onPaymentSuccess={() => store.onPaymentSuccess()}
                                    onPaymentFailure={() => store.onPaymentFailure()}
                                />
                            </DialogContent>
                        </Dialog>
                    );
                }}
            </Observer>

        </PatientPageContainer>
    );
}

export function ApptDetailsAppBar() {
    const store = useAppointmentDetailsStore();
    const t = store.t;
    const navigate = useNavigate();
    return (
        <PatientPageAppBar
            leading={
                <PatientAppBarLeading>
                    <PatientAppBarButton
                        icon={ArrowLeft}
                        onClick={() => navigateBackOrFallback(navigate, patientAppointmentListRoute)}
                        tooltip={t('actions.back', { ns: baseNamespace })}
                    />
                    <PatientAppBarButton
                        icon={ArrowLeft}
                        onClick={() => navigate(apptPgURL(store.appointmentId))}
                        tooltip={t('actions.back', { ns: baseNamespace })}
                    />
                    <PatientAppBarTitle>{t('apptDetails.pageTitle')}</PatientAppBarTitle>
                </PatientAppBarLeading>
            }
        />
    );
}