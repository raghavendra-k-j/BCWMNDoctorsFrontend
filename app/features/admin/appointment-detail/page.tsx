import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, FileText } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useEffect } from "react";
import { useParams } from "react-router";
import { AdminAppointmentDetailContext, useAdminAppointmentDetailStore } from "./context";
import { AdminAppointmentDetailStore } from "./store";

export default function AdminAppointmentDetailPage() {
    const { appointmentId } = useParams<{ appointmentId: string }>();
    if (!appointmentId) {
        throw new Error("Appointment ID is required");
    }
    const storeRef = useRef<AdminAppointmentDetailStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminAppointmentDetailStore({ appointmentId: parseInt(appointmentId) });
    }
    return (
        <AdminAppointmentDetailContext.Provider value={storeRef.current}>
            <PageInner appointmentId={appointmentId} />
        </AdminAppointmentDetailContext.Provider>
    );
}

function PageInner({ appointmentId }: { appointmentId: string }) {
    const store = useAdminAppointmentDetailStore();

    useEffect(() => {
        if (store.appointmentDetailState.isInit) {
            store.loadAppointmentDetail();
        }
    }, []);

    return (
        <AdminFixedMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Appointments"
                        variant="inactive"
                        to={adminAppointmentsListRoute}
                        icon={Calendar}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={`Appointment ${appointmentId}`}
                        variant="active"
                        icon={FileText}
                    />
                </AdminTitleGroup>
            </AdminPageHeaderBar>

            <Observer>
                {() => {
                    if (store.appointmentDetailState.isLoaded) {
                        return <MainContent />;
                    }
                    else if (store.appointmentDetailState.isError) {
                        return <AdminPageError
                            appError={store.appointmentDetailState.error}
                            onRetry={() => store.loadAppointmentDetail()}
                        />;
                    }
                    return <AdminPageLoader />;
                }}
            </Observer>
        </AdminFixedMain>
    );
}

function MainContent() {
    return (
        <div className="space-y-6 px-6 py-6">
            <h1 className="text-2xl font-bold">Appointment Details</h1>
            <div>Appointment details will be displayed here.</div>
        </div>
    );
}