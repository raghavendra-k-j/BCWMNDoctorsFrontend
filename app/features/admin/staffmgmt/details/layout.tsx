import type { StaffId } from "@/domain/common/types/staff-id";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminStaffDetailsAvailabilityRoute, adminStaffDetailsCalendarRoute, adminStaffDetailsProfileRoute, adminStaffDetailsUnavailabilityRoute, adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet } from "react-router";
import { StaffDetailsContext, useStaffDetailsStore } from "./context";
import { StaffDetailsStore } from "./store";
import { staffDetailsTabRoute, useStaffIdFromPath } from "./utils";
import { useSessionStore } from "@/features/session/context";

export default function StaffDetailsLayout() {
    const staffId = useStaffIdFromPath();
    const sessionStore = useSessionStore();
    const storeRef = useRef<StaffDetailsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new StaffDetailsStore({
            staffId: staffId as StaffId,
            sessionStore: sessionStore,
        });
    }

    return (
        <StaffDetailsContext.Provider value={storeRef.current}>
            <LayoutInner />
        </StaffDetailsContext.Provider>
    );
}


function LayoutInner() {
    const store = useStaffDetailsStore();

    useEffect(() => {
        if (store.staffDetailsState.isInit) {
            store.loadUserDetail();
        }
    }, []);

    return (<Observer>
        {() => {
            const MainComponent = store.staffDetailsState.isLoaded ? AdminFixedMain : AdminScrollableMain;
            let content: ReactNode;
            if (store.staffDetailsState.isLoaded) {
                content = <><Header /><Outlet /></>;
            } else if (store.staffDetailsState.isError) {
                const appError = store.staffDetailsState.error;
                content = <AdminPageError
                    appError={appError}
                    onRetry={() => store.loadUserDetail()}
                />;
            } else {
                content = <AdminPageLoader />;
            }
            return <MainComponent>{content}</MainComponent>;
        }}
    </Observer>);
}



export function Header() {
    const store = useStaffDetailsStore();
    const { t } = useTranslation(staffMgmtNamespace);
    const staffDetails = store.staffDetails;
    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t('staff_details_layout_title')}
                    variant="inactive"
                    to={adminStaffsListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={staffDetails.fullName}
                    variant="active"
                />
            </AdminTitleGroup>
            {store.staffDetails.role.type.isDoctor && <NavigationSection />}
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    const store = useStaffDetailsStore();
    const { t } = useTranslation(staffMgmtNamespace);

    return (
        <AdminNavTabs>
            <AdminNavTabsList>

                <AdminNavTabsTrigger
                    to={staffDetailsTabRoute(adminStaffDetailsProfileRoute, store.staffId)}>
                    {t('staff_details_tab_profile')}
                </AdminNavTabsTrigger>

                {store.staffDetails.role.type.isDoctor && (<>
                    <AdminNavTabsTrigger
                        to={staffDetailsTabRoute(adminStaffDetailsAvailabilityRoute, store.staffId)}>
                        {t('staff_details_tab_availability')}
                    </AdminNavTabsTrigger>

                    <AdminNavTabsTrigger
                        to={staffDetailsTabRoute(adminStaffDetailsUnavailabilityRoute, store.staffId)}>
                        {t('staff_details_tab_unavailability')}
                    </AdminNavTabsTrigger>

                    <AdminNavTabsTrigger
                        to={staffDetailsTabRoute(adminStaffDetailsCalendarRoute, store.staffId)}>
                        {t('staff_details_tab_calendar')}
                    </AdminNavTabsTrigger>
                </>)}

            </AdminNavTabsList>
        </AdminNavTabs>
    );
}