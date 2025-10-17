import { AdminFlexHeaderContainer, AdminFlexHeaderTitleContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminBreadcrumbs, type AdminBreadcrumbItemData } from "@/features/shared/components/breadcrumbs/admin-breadcrumb";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { CalendarPlus } from "lucide-react";

export function Header() {
    const items: AdminBreadcrumbItemData[] = [
        { label: 'Appointments', link: adminAppointmentsListRoute },
        { label: 'New Appointment', isCurrent: true },
    ];

    return (
        <AdminFlexHeaderContainer>
            <AdminBreadcrumbs items={items} />
            <AdminFlexHeaderTitleContainer className="border-t border-default">
                <AdminPageTitle title="New Appointment" icon={CalendarPlus} />
            </AdminFlexHeaderTitleContainer>
        </AdminFlexHeaderContainer>
    );
}