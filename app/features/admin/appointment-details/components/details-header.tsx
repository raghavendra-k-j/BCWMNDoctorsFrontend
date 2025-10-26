import { AppointmentStatus } from "@/domain/appointment/models/appointment-status";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { adminAppointmentDetailsNotificationsRoute, adminAppointmentDetailsOverviewRoute, adminAppointmentDetailsPaymentsRoute, adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Calendar, ChevronDown, Copy } from "lucide-react";
import { useAppointmentDetailsStore } from "../context";
import { copyPatientLinkFromAppointment } from "../utils/copy-patient-link";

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

    const handleCopyLink = () => {
        copyPatientLinkFromAppointment(store);
    };

    return (
        <div className="bg-surface border-b border-default flex flex-col">
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">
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
                <AdminActionsGroup>
                    <Button variant="outline" onClick={handleCopyLink}>
                        <Copy className="size-4" />
                        Copy Patient's Link
                    </Button>
                    <ActionPopover trigger={
                        <Button variant="outline">
                            More Actions
                            <ChevronDown className="size-4" />
                        </Button>}>
                        <ActionPopoverItem label="Reschedule appointment" onClick={() => store.setRescheduleDialogOpen(true)} />
                        <ActionPopoverItem variant={"destructive"} label="Cancel appointment" onClick={() => store.setCancelDialogOpen(true)} />
                    </ActionPopover>
                </AdminActionsGroup>
            </div>
            <div className="px-6">
                <NavigationSection />
            </div>
        </div>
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