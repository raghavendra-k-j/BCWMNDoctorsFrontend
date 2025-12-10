import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { canCreateStaff, canViewStaff } from "@/features/shared/permission/staffmgmt";
import { adminCreateStaffRoute } from "@/features/shared/routes/admin-routes";
import { globalNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { Stethoscope, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../../staffmgmt/route-type";
import { FilterByRolePopover, SearchBar } from "./header";
import { StaffListContext, StaffListStore, useStaffListStore } from "./store";
import { StaffTableView } from "./table-view";


/* 
  "create_staff_btn": "Create Staff",
  "create_doctor_btn": "Create Doctor",
*/

export default function StaffListPage() {
    const storeRef = useRef<StaffListStore | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([staffManagementNamespace, globalNamespace]);

    if (!storeRef.current || storeRef.current.routeType !== routeType) {
        storeRef.current = new StaffListStore({
            navigate: navigate,
            routeType: routeType,
            sessionStore: sessionStore,
            t: t,
        });
    }
    const store = storeRef.current;


    if (!canViewStaff(store.actor)) {
        return <AdminPageForbidden />;
    }

    useEffect(() => {
        if (store.initLoadStatus.isInit) {
            store.loadInitData();
        }
    }, [store]);


    return (
        <StaffListContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.initLoadStatus.isLoaded) {
                        return <StaffListPageContent />;
                    }
                    else if (store.initLoadStatus.isLoading) {
                        return (<AdminScrollableContainer>
                            <AdminPageLoader />
                        </AdminScrollableContainer>
                        );
                    }
                    else if (store.initLoadStatus.isError) {
                        const appError = store.initLoadStatus.error;
                        return (<AdminScrollableContainer>
                            <AdminPageError appError={appError} onRetry={() => store.loadInitData()} />
                        </AdminScrollableContainer>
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

    useEffect(() => {
        if (store.staffListState.isInit) {
            store.loadUsersList();
        }
    }, [store]);

    let pageTitle: string;
    let pageIcon: typeof Users;
    let btnText: string;
    if (store.routeType === StaffListRouteType.DOCTORS) {
        pageTitle = t('doctors_list_page_title');
        pageIcon = Stethoscope;
        btnText = t('create_doctor_btn');
    }
    else {
        pageTitle = t('staff_list_page_title');
        pageIcon = Users;
        btnText = t('create_staff_btn');
    }

    return (
        <AdminFixedMain>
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
                            t("doctors_list_page_search_placeholder")
                            : t("staff_list_page_search_placeholder")}
                    />
                    {store.routeType !== StaffListRouteType.DOCTORS && <FilterByRolePopover />}
                    <FilterByStatusPopover
                        isActive={() => store.isActiveFilter}
                        onChange={(value) => {
                            store.changeActiveStatus(value);
                        }}
                    />
                    {canCreateStaff(store.actor) && <CreateButton
                        onClick={() => store.navigate(adminCreateStaffRoute)}
                        text={btnText}
                    />}
                </AdminActionsGroup>
            </AdminPageHeaderBar>
            <AdminDataTableContainer>
                {/* Main Table */}
                <StaffTableView />

                {/* Activate and Deactivate Modals */}
                <Observer>
                    {() => {
                        if (store.deactivatingStaffMember) {
                            const staff = store.deactivatingStaffMember;
                            return (
                                <DeactivateDialog
                                    title={t('staff_deactivate_heading', { ns: staffManagementNamespace })}
                                    successMessage={t('staff_deactivate_success_msg', { ns: staffManagementNamespace })}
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

            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}