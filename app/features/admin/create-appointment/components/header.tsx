import { AdminFlexHeaderContainer, AdminFlexHeaderTitleContainer, AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminBreadcrumbs, type AdminBreadcrumbItemData } from "@/features/shared/components/breadcrumbs/admin-breadcrumb";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { CalendarPlus } from "lucide-react";
import { Stepper } from "./stepper";


/* 
<AdminFlexHeaderContainer>
                    <AdminBreadcrumbs items={items} />
                    <div className="flex flex-row items-center justify-between gap-3 px-6 py-1 border-t border-default">
                        <AdminPageTitle title="New User" icon={UserPlus} />
                        <Observer>
                            {() => (
                                <SaveButton
                                    text={store.submitState.isLoading ? "Saving..." : "Save"}
                                    type="submit"
                                    loading={store.submitState.isLoading}
                                    disabled={store.submitState.isLoading}
                                />
                            )}
                        </Observer>
                    </div>
                </AdminFlexHeaderContainer>
*/

export function Header() {
    const items: AdminBreadcrumbItemData[] = [
        { label: 'Appointments', link: adminAppointmentsListRoute },
        { label: 'New Appointment', isCurrent: true },
    ];

    return (
        <AdminFlexHeaderContainer>
            <AdminBreadcrumbs items={items} />
            <AdminFlexHeaderTitleContainer className="border-t border-default">
                <div className="flex items-center justify-between gap-6 w-full">
                    <AdminPageTitle title="New Appointment" icon={CalendarPlus} />
                    <div className="flex-shrink-0">
                        <Stepper />
                    </div>
                </div>
            </AdminFlexHeaderTitleContainer>
        </AdminFlexHeaderContainer>
    );
}