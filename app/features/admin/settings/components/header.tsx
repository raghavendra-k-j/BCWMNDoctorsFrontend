import { AdminFlexHeaderContainer, AdminFlexHeaderTitleContainer, AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { Settings } from "lucide-react";
import { adminSettingsGeneralRoute, adminSettingsConsultationHoursRoute, adminSettingsNotificationTemplatesRoute } from "@/features/shared/routes/admin-routes";

export function Header() {
    return (
        <AdminFlexHeaderContainer>
            <AdminFlexHeaderTitleContainer>
                <AdminPageTitle title="Settings" icon={Settings} />
            </AdminFlexHeaderTitleContainer>
            <NavigationSection />
        </AdminFlexHeaderContainer>
    );
}

function NavigationSection() {
    return (
        <AdminNavTabs className="border-t border-default gap-0">
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={adminSettingsGeneralRoute}>General</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsConsultationHoursRoute}>Consultation Hours</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsNotificationTemplatesRoute}>Notification Templates</AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}