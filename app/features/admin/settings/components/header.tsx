import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { Settings } from "lucide-react";
import { adminSettingsGeneralRoute, adminSettingsConsultationHoursRoute, adminSettingsNotificationTemplatesRoute } from "@/features/shared/routes/admin-routes";

export function Header() {
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Settings"
                    icon={Settings}
                />
            </AdminTitleGroup>
            <NavigationSection />
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={adminSettingsGeneralRoute}>General</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsConsultationHoursRoute}>Consultation Hours</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsNotificationTemplatesRoute}>Notification Templates</AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}