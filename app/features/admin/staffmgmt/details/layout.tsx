import { formatFullName } from "@/core/utils/name";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminTabbedPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs";
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canEditStaff, canViewDoctorAvailability, canViewDoctorUnavailability, canViewStaff } from "@/features/shared/permissions/staff-permissions";
import { adminStaffDetailsAvailabilityRoute, adminStaffDetailsProfileRoute, adminStaffDetailsUnavailabilityRoute, adminStaffsListRoute, adminDoctorListRoute } from "@/features/shared/routes/admin-routes";
import { adminNamespace, baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { TruncatedText } from "@/ui/components/truncated-text";
import { UserCircle, Users, Stethoscope } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Outlet, useLocation } from "react-router";
import { findRouteTypeFromPath } from "../route-type";
import { StaffProfileContext, StaffProfileStore, useStaffProfileStore } from "../profile/store";
import { ProfileViewMode } from "./types";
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
    const { t } = useTranslation([staffMgmtNamespace, baseNamespace]);
    const profileStoreRef = useRef<StaffProfileStore | null>(null);
    if (!storeRef.current || storeRef.current.staffId !== staffId) {
        storeRef.current = new StaffDetailsStore({
            staffId: staffId,
            sessionStore: sessionStore,
            routeType: routeType,
            t: t,
        });
        profileStoreRef.current = new StaffProfileStore({ t });
    } else if (!profileStoreRef.current) {
        profileStoreRef.current = new StaffProfileStore({ t });
    }
    const store = storeRef.current;
    const profileStore = profileStoreRef.current!;
    const isOwnProfile = store.staffId === store.actor.staffId;
    const hasPermission = canViewStaff(store.sessionStore.adminUser.sessionRole);
    const isPageViewAllowed = isOwnProfile || hasPermission;
    if (!isPageViewAllowed) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <PageForbidden />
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
            <StaffProfileContext.Provider value={profileStore}>
                <Observer>
                    {() => {
                        let content: ReactNode;
                        if (store.staffDetailsState.isLoaded) {
                            content = <><Header /><Outlet /></>;
                        } else if (store.staffDetailsState.isError) {
                            const appError = store.staffDetailsState.error;
                            content = <PageError
                                error={appError}
                                onRetry={() => store.loadStaffDetails()}
                            />;
                        } else {
                            content = <AdminPageLoader />;
                        }
                        return <AdminMain scrollable={!store.staffDetailsState.isLoaded}>{content}</AdminMain>;
                    }}
                </Observer>
            </StaffProfileContext.Provider>
        </StaffDetailsContext.Provider>
    );
}


export function Header() {
    const store = useStaffDetailsStore();
    const profileStore = useStaffProfileStore();
    const { t: tAdmin } = useTranslation(adminNamespace);
    const t = store.t;
    const staffDetails = store.staffDetails;
    const isMyProfile = String(store.staffId) === String(store.actor.staffId);
    const location = useLocation();
    const isOnProfileTab = location.pathname.endsWith('/profile');

    const isDoctor = staffDetails.role.type.isDoctor;
    const listRoute = isDoctor ? adminDoctorListRoute : adminStaffsListRoute;
    const listTitle = isDoctor
        ? t('staffDetailsLayout.breadcrumbs.allDoctors', { ns: staffMgmtNamespace })
        : t('staffDetailsLayout.breadcrumbs.allStaff', { ns: staffMgmtNamespace });
    const ListIcon = isDoctor ? Stethoscope : Users;

    const canEdit = canEditStaff(store.sessionStore.adminUser.sessionRole) || isMyProfile;

    return (
        <AdminTabbedPageHeaderBar>
            <>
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
                                    <span className="flex min-w-0 flex-1 items-center gap-2">
                                        <TruncatedText className="min-w-0 flex-1 max-w-full" lines={1}>
                                            {formatFullName(staffDetails.firstName, staffDetails.lastName, staffDetails.salutation)}
                                        </TruncatedText>
                                        <span className="shrink-0 text-secondary text-xs">({formatHashedId(store.staffId)})</span>
                                    </span>
                                }
                                variant="active"
                            />
                        </>
                    )}
                </AdminTitleGroup>
                {isOnProfileTab && canEdit && (
                    <Observer>
                        {() => profileStore.profileViewMode === ProfileViewMode.VIEW ? (
                            <Button variant="outline" size="sm" onClick={() => profileStore.enterEditMode()}>
                                {t('staffUpsert.actions.editProfile', { ns: staffMgmtNamespace })}
                            </Button>
                        ) : null}
                    </Observer>
                )}
            </>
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
