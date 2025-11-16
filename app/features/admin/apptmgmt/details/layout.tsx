import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { Skeleton } from "@/ui/components/skeleton/skeleton";
import { reaction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Outlet, useParams } from "react-router";
import { CancelAppointmentModel } from "./cancel/view";
import { AppointmentDetailsHeader } from "../apptmgmt/components/details-header";
import { AppointmentDetailsContext, useAppointmentDetailsStore } from "./context";
import { RescheduleAppointmentModel } from "../apptmgmt/reschedule/view";
import { AppointmentDetailsStore } from "../apptmgmt/details/store";

/* 
Appointment Details Layout component
*/

export default function AppointmentDetailsLayout() {
    const params = useParams<{ appointmentId: string }>();
    const appointmentId = params.appointmentId;
    if (!appointmentId) {
        throw new Error("Appointment ID is required in the URL parameters.");
    }
    const storeRef = useRef<AppointmentDetailsStore | null>(null);
    if (!storeRef.current || storeRef.current.id !== Number(appointmentId)) {
        storeRef.current = new AppointmentDetailsStore({
            id: Number(appointmentId)
        });
    }
    return (
        <AppointmentDetailsContext.Provider value={storeRef.current}>
            <LayoutInner />
        </AppointmentDetailsContext.Provider>
    );
}

function LayoutInner() {
    const store = useAppointmentDetailsStore();

    useEffect(() => {
        store.loadAppointmentDetails();
    }, [store]);

    // Auto-refresh payment details if payment is pending
    useEffect(() => {
        // Use reaction to automatically start/stop auto-refresh based on payment status
        const disposer = reaction(
            () => store.paymentDetailsState.isLoaded && store.paymentDetails?.paymentStatus.value === ApptPaymentStatus.INITIATED.value,
            (shouldAutoRefresh) => {
                if (shouldAutoRefresh) {
                    store.startAutoRefreshPaymentDetails();
                } else {
                    store.stopAutoRefreshPaymentDetails();
                }
            }
        );

        // Cleanup: dispose of the reaction when component unmounts
        return () => {
            disposer();
            store.stopAutoRefreshPaymentDetails(); // Ensure auto-refresh is stopped
        };
    }, [store]);

    return (<AdminFixedContainer>
        <Observer>
            {() => {
                if (store.detailsState.isLoaded) {
                    return <LoadedView />;
                }
                else if (store.detailsState.isLoading) {
                    return (<LayoutSkeleton />);
                }
                else if (store.detailsState.isError) {
                    return (<AdminPageError
                        appError={store.detailsState.error}
                        onRetry={() => store.loadAppointmentDetails()}
                    />);
                }
                return null;
            }}
        </Observer>
    </AdminFixedContainer>);
}

function LoadedView() {
    const store = useAppointmentDetailsStore();
    const details = store.details;
    return (
        <>
            <AppointmentDetailsHeader />
            <Observer>
                {() => store.isCancelDialogOpen ? (
                    <CancelAppointmentModel
                        isOpen={() => store.isCancelDialogOpen}
                        appointmentId={details.id}
                        onAppointmentCancelled={() => { store.onAppointmentCancelled(); }}
                        onClose={() => store.setCancelDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Observer>
                {() => store.resheduleDialogOpen ? (
                    <RescheduleAppointmentModel
                        isOpen={() => store.resheduleDialogOpen}
                        appointmentId={details.id}
                        onAppointmentRescheduled={() => { store.onAppointmentRescheduled(); }}
                        onClose={() => store.setRescheduleDialogOpen(false)}
                    />
                ) : null}
            </Observer>
            <Outlet />
        </>
    );
}


function LayoutSkeleton() {
    return (
        <>
            {/* Header Skeleton */}
            <div className="bg-surface border-b border-default flex flex-col">
                <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">
                    <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-4 w-16" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-32" />
                    </div>
                </div>
                <div className="px-6 pb-2">
                    <div className="flex gap-4">
                        <Skeleton className="h-6 w-20" />
                        <Skeleton className="h-6 w-16" />
                        <Skeleton className="h-6 w-24" />
                    </div>
                </div>
            </div>
            {/* Content Skeleton */}
            <div className="p-6">
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-7 space-y-6">
                        {/* Appointment Details Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <div className="space-y-4 divide-y divide-default">
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                                <Skeleton className="h-12 w-full" />
                            </div>
                        </div>
                        {/* Consultation Details Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-40 mb-4" />
                            <div className="space-y-4">
                                <Skeleton className="h-16 w-full" />
                            </div>
                        </div>
                    </div>
                    <div className="col-span-12 lg:col-span-5">
                        {/* Payments Card Skeleton */}
                        <div className="rounded-lg p-6">
                            <Skeleton className="h-6 w-32 mb-4" />
                            <div className="space-y-4">
                                <Skeleton className="h-20 w-full" />
                                <Skeleton className="h-20 w-full" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}