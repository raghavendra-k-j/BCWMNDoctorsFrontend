import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { adminAppointmentDetailsNotificationsRoute, adminAppointmentDetailsOverviewRoute, adminAppointmentDetailsPaymentsRoute, adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AppointmentStatus } from "@/domain/appointment/models/appointment-status";
import { Calendar } from "lucide-react";
import { useAppointmentDetailsStore } from "../context";

function AppointmentTitleView({ code, status }: { code: string; status: AppointmentStatus }) {
    return (
        <div className="flex items-center gap-2">
            <span>{code}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}

export function AppointmentDetailsHeader() {
    const store = useAppointmentDetailsStore();
    const appointmentDetails = store.details;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Appointments"
                    variant="inactive"
                    to={adminAppointmentsListRoute}
                    icon={Calendar}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={<AppointmentTitleView code={appointmentDetails.code} status={appointmentDetails.status} />}
                    variant="active"
                />
            </AdminTitleGroup>
            <NavigationSection />
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    const store = useAppointmentDetailsStore();
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={replaceRouteParams(adminAppointmentDetailsOverviewRoute, { appointmentId: store.id.toString() })}>
                    Overview
                </AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={replaceRouteParams(adminAppointmentDetailsPaymentsRoute, { appointmentId: store.id.toString() })}>
                    Payment
                </AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={replaceRouteParams(adminAppointmentDetailsNotificationsRoute, { appointmentId: store.id.toString() })}>
                    Notifications
                </AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}