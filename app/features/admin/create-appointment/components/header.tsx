import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, CalendarPlus } from "lucide-react";
import { Stepper } from "./stepper";

export function Header() {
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
                    title="New Appointment"
                    variant="active"
                    icon={CalendarPlus}
                />
            </AdminTitleGroup>
            <Stepper />
        </AdminPageHeaderBar>
    );
}