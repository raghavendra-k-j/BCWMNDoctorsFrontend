import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { Users } from "lucide-react";
import { useParams } from "react-router";

export function UserDetailsHeader() {
    const { userId } = useParams<{ userId: string }>();

    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Users"
                    variant="inactive"
                    to="/admin/users"
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={userId || "User"}
                    variant="active"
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
                <AdminNavTabsTrigger to="profile">Profile</AdminNavTabsTrigger>
                <AdminNavTabsTrigger to="availability">Consultation Hours</AdminNavTabsTrigger>
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}