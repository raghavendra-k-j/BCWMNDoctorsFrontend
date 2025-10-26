import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Outlet, useParams } from "react-router";
import { CancelAppointmentModel } from "./cancel/view";
import { RescheduleAppointmentModel } from "./reschedule/view";
import { AppointmentDetailsHeader } from "./components/details-header";
import { AppointmentDetailsContext, useAppointmentDetailsStore } from "./context";
import { AppointmentDetailsStore } from "./store";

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

    return (<AdminFixedContainer>
        <Observer>
            {() => {
                if (store.detailsState.isLoaded) {
                    return <LoadedView />;
                }
                else if (store.detailsState.isLoading) {
                    return (<AdminPageLoader />);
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