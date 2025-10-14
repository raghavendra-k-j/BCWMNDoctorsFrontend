import { AdminFlexHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { UserStatusBadge } from "@/features/shared/components/badges/user-status-badge";
import { AdminBreadcrumbs, type AdminBreadcrumbItemData } from "@/features/shared/components/breadcrumbs/admin-breadcrumb";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Delete, Mail, Phone, Trash } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useAdminUserDetailStore } from "../context";
import { formatUserId } from "@/domain/common/utils/format-user-id";

export function Header() {
    const store = useAdminUserDetailStore();
    const user = store.userDetail;
    const items: AdminBreadcrumbItemData[] = [
        { label: 'Home', link: '/admin' },
        { label: 'Users', link: '/admin/users' },
        { label: `${user.firstName} ${user.lastName}`, isCurrent: true },
    ];
    return (
        <AdminFlexHeaderContainer>
            <AdminBreadcrumbs items={items} />
            <UserInfoSection />
            <NavigationSection />
        </AdminFlexHeaderContainer>
    );
}

function UserInfoSection() {
    const store = useAdminUserDetailStore();
    return (
        <Observer>
            {() => {
                const user = store.userDetail;
                return (
                    <div className="flex items-center justify-between border-t border-default px-6 py-3">
                        <div className="flex items-center gap-4">
                            <Avatar
                                id={user.id.toString()}
                                className="size-10"
                                textSizeClass="text-lg"
                                name={user.fullName}
                                imageUrl={user.profileUrl}
                            />
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-semibold text-strong">{user.fullName}</span>
                                    <Badge variant="secondary"># {formatUserId(user.id)}</Badge>
                                    <UserStatusBadge status={user.status} />
                                </div>
                                <div className="flex items-center gap-2 text-sm text-secondary">
                                    <span>Role: {user.role.name}</span>
                                    <span className="mx-1">|</span>
                                    <span className="flex items-center gap-1">
                                        <Mail className="size-4" />
                                        {user.email}
                                    </span>
                                    {user.phone?.number && (
                                        <>
                                            <span className="mx-1">|</span>
                                            <span className="flex items-center gap-1">
                                                <Phone className="size-4" />
                                                {user.phone.number}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm">
                                Deactivate
                            </Button>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

function NavigationSection() {
    const store = useAdminUserDetailStore();
    const userId = store.userDetail.id;
    return (
        <AdminNavTabs className="border-t border-default gap-0">
            <AdminNavTabsList>
                <AdminNavTabsTrigger to={`/admin/users/${userId}/profile`}>Profile</AdminNavTabsTrigger>
                {store.userDetail.role.type.isDoctor && (
                    <AdminNavTabsTrigger to={`/admin/users/${userId}/availability`}>
                        Availability
                    </AdminNavTabsTrigger>
                )}
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}