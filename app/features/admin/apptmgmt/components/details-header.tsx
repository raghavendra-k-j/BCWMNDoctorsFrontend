import { ApptStatus } from "@/domain/appt/models/appt-status";
import { AdminActionsGroup, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { adminAppointmentDetailsNotificationsRoute, adminAppointmentDetailsOverviewRoute, adminAppointmentDetailsPaymentsRoute, adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Button } from "@/ui/components/button/button";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover/action-popover";
import { Calendar, ChevronDown, Copy } from "lucide-react";
import { useApptDetailsStore } from "../details/store";
import { copyPatientApptLink } from "../utils/copy-patient-link";

function AppointmentTitleView({ apptCode, status }: { apptCode: string; status: ApptStatus }) {
    return (
        <div className="flex items-center gap-2">
            <span>{apptCode}</span>
            <AppointmentStatusBadge status={status} />
        </div>
    );
}

export function AppointmentDetailsHeader() {
    const store = useApptDetailsStore();
    const apptDetails = store.apptDetails;
    const apptId = store.apptId!;

    const handleCopyLink = () => {
        copyPatientApptLink(store);
    };

    return (
        <div className="bg-surface border-b border-default flex flex-col">
            <div className="flex justify-between items-center px-6 py-2 min-h-[52px]">

                {/* Page Title */}
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Appointments"
                        variant="inactive"
                        to={adminAppointmentsListRoute}
                        icon={Calendar}
                    />
                    <AdminPageCrumbSeparator />
                    <AdminPageCrumb
                        title={<AppointmentTitleView
                            apptCode={apptDetails.apptCode}
                            status={apptDetails.status}
                        />}
                        variant="active"
                    />
                </AdminTitleGroup>


                {/* Action Items */}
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

            {/* Nav Tabs */}
            <AdminNavTabs className="px-6">
                <AdminNavTabsList>
                    <AdminNavTabsTrigger
                        to={replaceRouteParams(adminAppointmentDetailsOverviewRoute, { appointmentId: apptId })}>
                        Overview
                    </AdminNavTabsTrigger>
                    <AdminNavTabsTrigger
                        to={replaceRouteParams(adminAppointmentDetailsPaymentsRoute, { appointmentId: apptId })}>
                        Payment
                    </AdminNavTabsTrigger>
                    <AdminNavTabsTrigger
                        to={replaceRouteParams(adminAppointmentDetailsNotificationsRoute, { appointmentId: apptId })}>
                        Notifications
                    </AdminNavTabsTrigger>
                </AdminNavTabsList>
            </AdminNavTabs>

        </div>
    );
}