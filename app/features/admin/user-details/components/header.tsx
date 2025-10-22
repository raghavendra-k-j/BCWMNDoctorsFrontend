import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { adminUserDetailConsulationTimeRoute, adminUserDetailProfileRoute, adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Users } from "lucide-react";
import { useAdminUserDetailsStore } from "../context";

export function UserDetailsHeader() {
    const store = useAdminUserDetailsStore();
    const userDetails = store.userDetails;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Users"
                    variant="inactive"
                    to={adminUsersListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={userDetails.fullName}
                    variant="active"
                />
            </AdminTitleGroup>
            <NavigationSection />
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    const store = useAdminUserDetailsStore();
    return (
        <AdminNavTabs>
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={replaceRouteParams(adminUserDetailProfileRoute, { userId: store.userId.toString() })}>Profile</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to={replaceRouteParams(adminUserDetailConsulationTimeRoute, { userId: store.userId.toString() })}>Consultation Time</AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}