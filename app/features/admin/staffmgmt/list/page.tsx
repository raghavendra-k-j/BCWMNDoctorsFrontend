import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { adminCreateStaffRoute } from "@/features/shared/routes/admin-routes";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { Stethoscope, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../../staffmgmt/route-type";
import { StaffListContext, useStaffListStore } from "./store";
import { FilterByRolePopover, SearchBar } from "./header";
import { StaffListStore } from "./store";
import { StaffTableView } from "./table-view";
import { useSessionStore } from "@/features/session/context";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { canCreateStaff, canViewStaff } from "@/features/shared/permission/staffmgmt";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";

export default function StaffListPage() {
    const storeRef = useRef<StaffListStore | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    const sessionStore = useSessionStore();
    if (!storeRef.current || storeRef.current.routeType !== routeType) {
        storeRef.current = new StaffListStore({
            navigate: navigate,
            routeType: routeType,
            sessionStore: sessionStore,
        });
        storeRef.current.loadInitData();
    }
    const store = storeRef.current;
    if (!canViewStaff(store.currentActor)) {
        return <AdminPageForbidden />;
    }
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
    const { t } = useTranslation(staffMgmtNamespace);
    const navigate = useNavigate();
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
        btnText = t('doctors_list_btn_create');
    }
    else {
        pageTitle = t('staff_list_page_title');
        pageIcon = Users;
        btnText = t('staff_list_btn_create');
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
                        isActive={() => store.filterIsActive}
                        onChange={(value) => {
                            store.changeActiveStatus(value);
                        }}
                    />
                    {canCreateStaff(store.currentActor) && <CreateButton
                        onClick={() => navigate(adminCreateStaffRoute)}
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
                            return (<DeactivateDialog
                                title="Deactivate Staff Member"
                                onConfirm={(reason) => store.deactivateStaffMember(staff.staffId, reason)}
                                onCancel={() => store.closeDeactivateModal()}
                                successMessage="Staff member deactivated successfully."
                                onSuccess={() => {
                                    store.closeDeactivateModal();
                                    store.resetAndLoadUsersList();
                                }}
                            />);
                        }
                        return null;
                    }}
                </Observer>

            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}