import { formatFullName } from "@/core/utils/name";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canViewDoctorAvailability, canViewDoctorUnavailability, canViewStaff } from "@/features/shared/permissions/staff-permissions";
import { adminStaffDetailsAvailabilityRoute, adminStaffDetailsProfileRoute, adminStaffDetailsUnavailabilityRoute, adminStaffsListRoute, adminDoctorListRoute } from "@/features/shared/routes/admin-routes";
import { adminNamespace, baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { UserCircle, Users, Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import { findRouteTypeFromPath } from "../route-type";
import { StaffDetailsContext, useStaffDetailsStore } from "./context";
import { StaffDetailsStore } from "./store";
import { staffDetailsTabRoute, useStaffIdFromPath } from "./utils";

//Code Review: COMPLETED
export default function StaffDetailsLayout() {
    const staffId = useStaffIdFromPath();
    const sessionStore = useSessionStore();
    const storeRef = useRef<StaffDetailsStore | null>(null);
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    const { t } = useTranslation([staffManagementNamespace, baseNamespace]);
    if (!storeRef.current || storeRef.current.staffId !== staffId) {
        storeRef.current = new StaffDetailsStore({
            staffId: staffId,
            sessionStore: sessionStore,
            routeType: routeType,
            t: t,
        });
    }
    const store = storeRef.current;
    const isOwnProfile = store.staffId === store.actor.staffId;
    const hasPermission = canViewStaff(store.sessionStore.adminUser.sessionRole);
    const isPageViewAllowed = isOwnProfile || hasPermission;
    if (!isPageViewAllowed) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <StaffDetailsContext.Provider value={store}>
            <Observer>
                {() => {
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
                    return <AdminMain scrollable={!store.staffDetailsState.isLoaded}>{content}</AdminMain>;
                }}
            </Observer>
        </StaffDetailsContext.Provider>
    );
}


export function Header() {
    const store = useStaffDetailsStore();
    const { t: tAdmin } = useTranslation(adminNamespace);
    const t = store.t;
    const staffDetails = store.staffDetails;
    const isMyProfile = String(store.staffId) === String(store.actor.staffId);

    const isDoctor = staffDetails.role.type.isDoctor;
    const listRoute = isDoctor ? adminDoctorListRoute : adminStaffsListRoute;
    const listTitle = isDoctor ? t('staffDetailsLayout.breadcrumbs.allDoctors') : t('staffDetailsLayout.breadcrumbs.allStaff');
    const ListIcon = isDoctor ? Stethoscope : Users;

    return (
        <AdminTabbedPageHeaderBar>
            <AdminTitleGroup>
                {isMyProfile ? (
                    <AdminPageCrumb
                        title={tAdmin('navmenu.my-profile')}
                        variant="active"
                        icon={UserCircle}
                    />
                ) : (
                    <>
                        <AdminPageCrumb
                            title={listTitle}
                            variant="inactive"
                            to={listRoute}
                            icon={ListIcon}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title={
                                <>
                                    {formatFullName(staffDetails.firstName, staffDetails.lastName, staffDetails.salutation)}
                                    <span className="text-secondary text-xs ml-2">({formatHashedId(store.staffId)})</span>
                                </>
                            }
                            variant="active"
                        />
                    </>
                )}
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
                    {t('staffDetailsLayout.tabs.profile')}
                </AdminNavTabsTrigger>

                {store.staffDetails.role.type.isDoctor && (<>
                    {canViewDoctorAvailability(store.sessionStore.adminUser.sessionRole) && (
                        <AdminNavTabsTrigger
                            to={staffDetailsTabRoute(adminStaffDetailsAvailabilityRoute, store.staffId)}>
                            {t('staffDetailsLayout.tabs.availability')}
                        </AdminNavTabsTrigger>
                    )}

                    {canViewDoctorUnavailability(store.sessionStore.adminUser.sessionRole) && (
                        <AdminNavTabsTrigger
                            to={staffDetailsTabRoute(adminStaffDetailsUnavailabilityRoute, store.staffId)}>
                            {t('staffDetailsLayout.tabs.unavailability')}
                        </AdminNavTabsTrigger>
                    )}
                </>)}
            </AdminNavTabsList>
        </AdminNavTabs>
    );
}