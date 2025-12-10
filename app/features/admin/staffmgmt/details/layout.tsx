import { staffFullName } from "@/domain/usermgmt/models/staff-details";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminStaffDetailsAvailabilityRoute, adminStaffDetailsCalendarRoute, adminStaffDetailsProfileRoute, adminStaffDetailsUnavailabilityRoute, adminStaffsListRoute } from "@/features/shared/routes/admin-routes";
import { globalNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { appEnv } from "@/core/config/app-env";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import { findRouteTypeFromPath } from "../route-type";
import { StaffDetailsContext, useStaffDetailsStore } from "./context";
import { StaffDetailsStore } from "./store";
import { staffDetailsTabRoute, useStaffIdFromPath } from "./utils";

export default function StaffDetailsLayout() {
    const staffId = useStaffIdFromPath();
    const sessionStore = useSessionStore();
    const storeRef = useRef<StaffDetailsStore | null>(null);
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    const { t } = useTranslation([staffManagementNamespace, globalNamespace]);
    if (!storeRef.current || storeRef.current.staffId !== staffId) {
        storeRef.current = new StaffDetailsStore({
            staffId: staffId,
            sessionStore: sessionStore,
            routeType: routeType,
            t: t,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.staffDetailsState.isInit) {
            store.loadStaffDetails();
        }
    }, [store]);

    return (
        <StaffDetailsContext.Provider value={store}>
            <Observer>
                {() => {
                    const MainComponent = store.staffDetailsState.isLoaded ? AdminFixedMain : AdminScrollableMain;
                    let content: ReactNode;
                    if (store.staffDetailsState.isLoaded) {
                        content = <><Header /><Outlet /></>;
                    } else if (store.staffDetailsState.isError) {
                        const appError = store.staffDetailsState.error;
                        content = <AdminPageError
                            appError={appError}
                            onRetry={() => store.loadStaffDetails()}
                        />;
                    } else {
                        content = <AdminPageLoader />;
                    }
                    return <MainComponent>{content}</MainComponent>;
                }}
            </Observer>
        </StaffDetailsContext.Provider>
    );
}


export function Header() {
    const store = useStaffDetailsStore();
    const t = store.t;
    const staffDetails = store.staffDetails;

    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t('staff_list_page_title')}
                    variant="inactive"
                    to={adminStaffsListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title={staffFullName(staffDetails)}
                    variant="active"
                />
            </AdminTitleGroup>
            {store.staffDetails.role.type.isDoctor && <NavigationSection />}
        </AdminTabbedPageHeaderBar>
    );
}

function NavigationSection() {
    const store = useStaffDetailsStore();
    const t = store.t;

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

                    {appEnv.isDevelopmentMode && (
                        <AdminNavTabsTrigger
                            to={staffDetailsTabRoute(adminStaffDetailsCalendarRoute, store.staffId)}>
                            {t('staff_details_tab_calendar')}
                        </AdminNavTabsTrigger>
                    )}
                </>)}
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}