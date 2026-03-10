import { logger } from "@/core/utils/logger";
import { CompleteAppointmentDialog } from "@/features/admin/apptmgmt/complete";
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { ApptPaymentInfoView } from "@/features/common/apptmgmt/components/appt-payment-info-view";
import { ConsultationDetails } from "@/features/common/apptmgmt/components/consulation-details";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { VisitDetailsDialog } from "@/features/common/apptmgmt/visit-details";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { cn } from "@/ui/utils/cn";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { ApptOverviewCard } from "../components/appt-overview-card";
import { useApptDetailsStore } from "../store";
import type { AppointmentDetailsViewProps } from "../types";

//#region Main View Component
// This is the reusable appointment details view that can be embedded in pages
export function AppointmentDetailsView(props: AppointmentDetailsViewProps = {}) {
    const store = useApptDetailsStore();

    const {
        ContainerComponent = AdminContainer,
        LoaderComponent = AdminPageLoader,
        ErrorComponent = AdminPageError,
        className,
    } = props;

    return (
        <Observer>
            {() => {
                const state = store.initDataState;
                switch (state.state) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <LoaderComponent />;
                    case DataStatus.LOADED:
                        return <MainContentBody ContainerComponent={ContainerComponent} className={className} />;
                    case DataStatus.ERROR:
                        return (
                            <ContainerComponent scrollable>
                                <ErrorComponent
                                    appError={state.error}
                                    onRetry={() => store.loadAppointmentDetails()}
                                />
                            </ContainerComponent>
                        );
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}
//#endregion

//#region MainContentBody
function MainContentBody({
    ContainerComponent,
    className
}: {
    ContainerComponent: React.ComponentType<{ children: React.ReactNode; className?: string; scrollable?: boolean }>;
    className?: string;
}) {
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
                            logger.debug("onAppointmentRescheduled called from view");
                            store.onAppointmentRescheduled();
                        }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>

            {/* Complete Modal */}
            <Observer>
                {() => (store.isCompleteDialogOpen) ? (
                    <CompleteAppointmentDialog
                        apptId={apptDetails.apptId}
                        visitInfo={apptDetails.visitInfo}
                        onApptCompleted={() => store.onAppointmentCompleted()}
                        onClose={() => store.setCompleteDialogOpen(false)}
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
            <ContainerComponent className={cn("p-6 @container/appt-details overflow-y-auto", className)} scrollable={false}>
                <div className="grid grid-cols-1 @4xl/appt-details:grid-cols-12 gap-6">

                    {/* Overview and Consultation Details */}
                    <div className={cn(
                        "flex flex-col gap-6",
                        "@4xl/appt-details:col-span-7"
                    )}>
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
            </ContainerComponent>
        </>
    );
}
//#endregion
