import type { StaffId } from "@/domain/common/types/staff-id";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminUserDetailCalenderRoute, adminUserDetailConsulationOfflineRoute, adminUserDetailConsulationOnlineRoute, adminUserDetailConsulationTimeRoute, adminUserDetailProfileRoute, adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { Outlet, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { AdminUserDetailsContext, useAdminUserDetailsStore } from "./context";
import { AdminUserDetailsStore } from "./store";


export default function AdminUserDetailsLayout() {
    const { userId } = useParams<{ userId: string }>();
    if (!userId) {
        throw new Error("User ID is required in the URL parameters.");
    }

    const storeRef = useRef<AdminUserDetailsStore | null>(null);
    if (!storeRef.current || storeRef.current.userId !== Number(userId)) {
        storeRef.current = new AdminUserDetailsStore({
            userId: Number(userId) as StaffId
        });
    }

    return (
        <AdminUserDetailsContext.Provider value={storeRef.current}>
            <LayoutInner />
        </AdminUserDetailsContext.Provider>
        
    );
}


function LayoutInner() {
    const store = useAdminUserDetailsStore();

    useEffect(() => {
        store.loadUserDetail();
    }, []);

    return (
        <>
        
    <Observer>
        {() => {
            const MainComponent = store.userDetailState.isLoaded ? AdminFixedMain : AdminScrollableMain;
            let content: ReactNode;
            if (store.userDetailState.isLoaded) {
                content = <><UserDetailsHeader /><Outlet /></>;
            } else if (store.userDetailState.isError) {
                const appError = store.userDetailState.error;
                content = <AdminPageError
                    appError={appError}
                    onRetry={() => store.loadUserDetail()}
                />;
            } else {
                content = <AdminPageLoader />;
            }
            return <MainComponent>{content}</MainComponent>;
        }}
    </Observer>
    </>    
);
}



export function UserDetailsHeader() {
    const store = useAdminUserDetailsStore();
    const { t } = useTranslation('usermgmt');
    const userDetails = store.userDetails;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t('users_layout_title')}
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
    const { t } = useTranslation('usermgmt');
    return (
        <AdminNavTabs>
            <AdminNavTabsList>

                <AdminNavTabsTrigger
                    to={replaceRouteParams(adminUserDetailProfileRoute, { userId: store.userId.toString() })}>
                    {t('tab_profile')}
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={replaceRouteParams(adminUserDetailConsulationOnlineRoute, { userId: store.userId.toString() })}>
                    {t('tab_availability')}
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={replaceRouteParams(adminUserDetailConsulationOfflineRoute, { userId: store.userId.toString() })}>
                    {t('tab_unavailability')}
                </AdminNavTabsTrigger>

                <AdminNavTabsTrigger
                    to={replaceRouteParams(adminUserDetailCalenderRoute, { userId: store.userId.toString() })}>
                    {t('tab_calendar')}
                </AdminNavTabsTrigger>

            </AdminNavTabsList>
        </AdminNavTabs>
    );
}