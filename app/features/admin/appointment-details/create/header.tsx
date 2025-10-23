import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, CalendarPlus } from "lucide-react";
import { CreateAppointmentStepper } from "../components/create-stepper";

export function CreateAppointmentHeader() {
    return (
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
                    title="Create Appointment"
                    variant="active"
                    icon={CalendarPlus}
                />
            </AdminTitleGroup>
            <CreateAppointmentStepper />
        </AdminPageHeaderBar>
    );
}