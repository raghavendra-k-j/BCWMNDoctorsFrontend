import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, FileText } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { AdminAppointmentDetailContext, useAdminAppointmentDetailStore } from "./context";
import { AdminAppointmentDetailStore } from "./store";
import { DetailHeader } from "./components/detail-header";
import { AppointmentCard } from "./components/appointment-card";
import { PatientCard } from "./components/patient-card";
import { DoctorCard } from "./components/doctor-card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/ui/components/tabs";
import { OverviewTab } from "./components/tabs/overview-tab";
import { PaymentsTab } from "./components/tabs/payments-tab";
import { NotificationsTab } from "./components/tabs/notifications-tab";
import { TeleconsultationTab } from "./components/tabs/teleconsultation-tab";
import { ActivityTab } from "./components/tabs/activity-tab";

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
        <div className="flex flex-col h-full overflow-hidden">
            {/* <DetailHeader
                appointmentId="12345"
                status="confirmed"
                date="March 15, 2024"
                time="10:00 AM - 10:30 AM"
                countdown="Starts in 12m"
                role="admin"
            /> */}

            <div className="flex-1 overflow-hidden">
                <div className="grid grid-cols-12 gap-4 h-full p-6">
                    {/* Left Rail - 4 columns */}
                    {/* <div className="col-span-4 space-y-4 overflow-y-auto">
                        <AppointmentCard />
                        <PatientCard />
                        <DoctorCard />
                    </div> */}

                    {/* Right Content - 8 columns */}
                    <div className="col-span-12 overflow-y-auto">
                        <Tabs defaultValue="overview" className="h-full flex flex-col">
                            <TabsList>
                                <TabsTrigger value="overview">Overview</TabsTrigger>
                                <TabsTrigger value="payments">Payments</TabsTrigger>
                                <TabsTrigger value="notifications">Notifications</TabsTrigger>
                                <TabsTrigger value="teleconsultation">Teleconsultation</TabsTrigger>
                                <TabsTrigger value="activity">Activity</TabsTrigger>
                            </TabsList>

                            <TabsContent value="overview" className="flex-1">
                                <OverviewTab />
                            </TabsContent>

                            <TabsContent value="payments" className="flex-1">
                                <PaymentsTab />
                            </TabsContent>

                            <TabsContent value="notifications" className="flex-1">
                                <NotificationsTab />
                            </TabsContent>

                            <TabsContent value="teleconsultation" className="flex-1">
                                <TeleconsultationTab />
                            </TabsContent>

                            <TabsContent value="activity" className="flex-1">
                                <ActivityTab />
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}