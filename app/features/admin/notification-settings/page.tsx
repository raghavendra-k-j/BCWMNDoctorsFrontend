import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { adminSettingsGeneralRoute, adminSettingsNotificationSettingsGeneralRoute, adminSettingsNotificationSettingsEmailRoute, adminSettingsNotificationSettingsSMSRoute, adminSettingsNotificationSettingsWhatsappRoute } from "@/features/shared/routes/admin-routes";
import { Settings, UserRoundCog } from "lucide-react";
import { useRef } from "react";
import { AdminNotificationSettingsContext } from "./context";
import { AdminNotificationSettingsStore } from "./store";

export default function AdminNotificationSettingsPage() {
    const storeRef = useRef<AdminNotificationSettingsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminNotificationSettingsStore();
    }
    return (
        <AdminNotificationSettingsContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminNotificationSettingsContext.Provider>
    );
}

function PageInner() {
    return (
        <AdminFixedMain asChild>
            <div>
                <AdminTabbedPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="Settings"
                            variant="inactive"
                            to={adminSettingsGeneralRoute}
                            icon={Settings}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="Notification Settings"
                            variant="active"
                            icon={UserRoundCog}
                        />
                    </AdminTitleGroup>
                    <NavigationSection />
                </AdminTabbedPageHeaderBar>
            </div>
        </AdminFixedMain>
    );
}

function NavigationSection() {
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={adminSettingsNotificationSettingsGeneralRoute}>General</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsNotificationSettingsEmailRoute}>Email</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsNotificationSettingsSMSRoute}>SMS</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={adminSettingsNotificationSettingsWhatsappRoute}>Whatsapp</AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}