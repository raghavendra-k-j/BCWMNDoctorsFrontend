import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { canCreateStaff, canViewStaff } from "@/features/shared/permissions";
import { adminCreateDoctorRoute, adminCreateStaffRoute } from "@/features/shared/routes/admin-routes";
import { baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { Stethoscope, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../../staffmgmt/route-type";
import { FilterByRolePopover, SearchBar } from "./header";
import { StaffListContext, StaffListStore, useStaffListStore } from "./store";
import { StaffTableView } from "./table-view";

export default function StaffListPage() {

    const navigate = useNavigate();
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([staffMgmtNamespace, baseNamespace]);

    const store = useMemo(() => new StaffListStore({
        navigate: navigate,
        routeType: routeType,
        sessionStore: sessionStore,
        t: t,
    }), [navigate, routeType, sessionStore, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);


    if (!canViewStaff(store.actor.sessionRole)) {
        return (<AdminMain scrollable={true} centered={true}>
            <AdminPageForbidden />
        </AdminMain>);
    }




    return (
        <StaffListContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.initLoadStatus.isLoaded) {
                        return <StaffListPageContent />;
                    }
                    else if (store.initLoadStatus.isLoading) {
                        return (<AdminMain scrollable={true} centered={true}>
                            <AdminPageLoader />
                        </AdminMain>
                        );
                    }
                    else if (store.initLoadStatus.isError) {
                        const appError = store.initLoadStatus.error;
                        return (<AdminMain scrollable={true} centered={true}>
                            <AdminPageError appError={appError} onRetry={() => store.loadInitData()} />
                        </AdminMain>
                        );
                    }
                    return null;
                }}
            </Observer>
        </StaffListContext.Provider>
    );
}

function StaffListPageContent() {
    const store = useStaffListStore();
    const t = store.t;



    let pageTitle: string;
    let pageIcon: typeof Users;
    let btnText: string;
    if (store.routeType === StaffListRouteType.DOCTORS) {
        pageTitle = t('listPage.title.doctor');
        pageIcon = Stethoscope;
        btnText = t('staffUpsert.actions.createDoctor', { ns: staffMgmtNamespace });
    }
    else {
        pageTitle = t('listPage.title.staff');
        pageIcon = Users;
        btnText = t('staffUpsert.actions.createStaff', { ns: staffMgmtNamespace });
    }

    return (
        <AdminMain scrollable={false}>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title={pageTitle}
                        icon={pageIcon}
                    />
                </AdminTitleGroup>
                <AdminActionsGroup className="flex-1 justify-end">
                    <SearchBar
                        placeholder={store.routeType === StaffListRouteType.DOCTORS ?
                            t("listPage.searchPlaceholder.doctor")
                            : t("listPage.searchPlaceholder.staff")}
                    />
                    {store.routeType !== StaffListRouteType.DOCTORS && <FilterByRolePopover />}
                    <FilterByStatusPopover
                        isActive={() => store.isActiveFilter}
                        onChange={(value) => {
                            store.changeActiveStatus(value);
                        }}
                    />
                    {canCreateStaff(store.actor.sessionRole) && <CreateButton
                        onClick={() => store.navigate(store.routeType === StaffListRouteType.DOCTORS ? adminCreateDoctorRoute : adminCreateStaffRoute)}
                        text={btnText}
                    />}
                </AdminActionsGroup>
            </AdminPageHeaderBar>
            <DataTableContainer>
                {/* Main Table */}
                <StaffTableView />

                {/* Activate and Deactivate Modals */}
                <Observer>
                    {() => {
                        if (store.deactivatingStaffMember) {
                            const staff = store.deactivatingStaffMember;
                            return (
                                <DeactivateDialog
                                    title={t('listPage.deactivate.title', { ns: staffMgmtNamespace })}
                                    successMessage={t('listPage.deactivate.success', { ns: staffMgmtNamespace })}
                                    onConfirm={(reason) => store.deactivateStaffMember(staff.staffId, reason)}
                                    onCancel={() => store.setDeactivateModalStaffMember(null)}
                                    onSuccess={() => {
                                        store.setDeactivateModalStaffMember(null);
                                        store.resetAndLoadUsersList();
                                    }}
                                />
                            );
                        }
                        return null;
                    }}
                </Observer>

            </DataTableContainer>
        </AdminMain>
    );
}
