import { ApptStatus } from "@/domain/appt/models/appt-status";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ConsultationDetails } from "@/features/common/apptmgmt/components/consulation-details";
import { PaymentDetailsCard } from "@/features/common/apptmgmt/components/payment-details-card";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { useSessionStore } from "@/features/session/context";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { apptBaseNamespace, apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Calendar, MoreVertical } from "lucide-react";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApptDetailsContext, useApptDetailsStore } from "../details/context";
import { ApptOverviewCard } from "./appt-overview-card";
import { ApptDetailsStore } from "./store";
import { useApptId } from "./utils";


//#region Main View
export default function AppointmentDetailsView() {
    const apptId = useApptId();
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([apptMgmtNamespace, apptBaseNamespace, baseNamespace]);

    const store = useMemo(() => new ApptDetailsStore({
        apptId: apptId,
        navigate: navigate,
        sessionStore: sessionStore,
        t: t
    }), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);



    return (
        <ApptDetailsContext.Provider value={store}>
            <AdminFixedContainer>
                <Observer>
                    {() => {
                        const state = store.apptDetailsState;
                        switch(state.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return <AdminPageLoader />;
                            case DataStatus.LOADED:
                                return <LoadedView />;
                            case DataStatus.ERROR:
                                return <AdminPageError
                                    appError={state.error}
                                    onRetry={() => store.loadAppointmentDetails()}
                                />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </AdminFixedContainer>
        </ApptDetailsContext.Provider>
    );
}
//#endregion


//#region Loaded View
function LoadedView() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    return (
        <>
            <AppointmentDetailsHeader />
            <Observer>
                {() => store.isCancelDialogOpen ? (
                    <CancelAppointmentDialog
                        appointmentId={apptDetails.apptId}
                        onAppointmentCancelled={() => { store.onAppointmentCancelled(); }}
                        onClose={() => store.setCancelDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Observer>
                {() => store.resheduleDialogOpen ? (
                    <RescheduleAppointmentModel
                        apptId={apptDetails.apptId}
                        onApptRescheduled={() => { store.onAppointmentRescheduled(); }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <ViewInner />
        </>
    );
}
//#endregion





//#region Appointment Title View
function AppointmentTitleView({ apptCode, status }: { apptCode: string; status: ApptStatus }) {
    return (
        <div className="flex items-center gap-2">
            <span>{apptCode}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}
//#endregion


//#region Appointment Details Header
function AppointmentDetailsHeader() {
    const { t } = useTranslation(apptMgmtNamespace);
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const apptId = store.apptId!;

    return (
        <div className="bg-surface border-b border-default flex flex-col">
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">

                {/* ... Title Group ... */}
                <AdminTitleGroup>
                    {/* ... crumbs ... */}
                    <AdminPageCrumb
                        title={t('details.breadcrumb')}
                        variant="inactive"
                        to={adminAppointmentsListRoute}
                        icon={Calendar}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={<AppointmentTitleView
                            apptCode={apptDetails.apptId}
                            status={apptDetails.status}
                        />}
                        variant="active"
                    />
                </AdminTitleGroup>


                {/* Action Items */}
                <AdminActionsGroup>
                    <ActionPopover trigger={
                        <Button variant="outline" size="icon">
                            <MoreVertical className="size-4" />
                        </Button>} >
                        <ActionPopoverItem label={t('actions.rescheduleAppt')} onClick={() => store.setRescheduleDialogOpen(true)} />
                        <ActionPopoverItem variant={"destructive"} label={t('actions.cancelAppt')} onClick={() => store.setCancelDialogOpen(true)} />
                    </ActionPopover>
                </AdminActionsGroup>

            </div>

        </div>
    );
}
//#endregion


//#region View Inner
function ViewInner() {
    return (
        <AdminScrollableContainer className="p-6">
            <div className="grid grid-cols-12 gap-6">
                {/*
                  Layout Logic:
                  - Free Appointment: Details take full width (col-span-12), Payment Info hidden.
                  - Paid Appointment: Details take 7 cols, Payment Info takes 5 cols.
                */}
                <ApptContentLayout />
            </div>
        </AdminScrollableContainer>
    );
}

function ApptContentLayout() {
    const store = useApptDetailsStore();
    const isFreeAppt = store.apptDetails.isFreeAppointment;

    if (isFreeAppt) {
        return (
            <div className="col-span-12 grid grid-cols-12 gap-6">
                <ApptOverviewCard className="col-span-12" />
                <ConsultationDetails
                    clinicalCategory={store.apptDetails.clinicalCategory}
                    apptType={store.apptDetails.apptType}
                    reason={store.apptDetails.reason}
                    symptoms={store.apptDetails.symptoms}
                    t={store.t}
                    className="col-span-12"
                />
            </div>
        );
    }

    return (
        <>
            {/* Left Column - Appointment & Consultation Details */}
            <div className="grid grid-cols-12 gap-6 col-span-12 lg:col-span-7">
                <ApptOverviewCard className="col-span-12" />
                <ConsultationDetails
                    clinicalCategory={store.apptDetails.clinicalCategory}
                    apptType={store.apptDetails.apptType}
                    reason={store.apptDetails.reason}
                    symptoms={store.apptDetails.symptoms}
                    t={store.t}
                    className="col-span-12"
                />
            </div>

            {/* Right Column - Payment Information */}
            <PaymentDetailsCard
                paymentInfo={store.paymentDetails}
                t={store.t}
                className="col-span-12 lg:col-span-5 self-start"
            />
        </>
    );
}

//#endregion