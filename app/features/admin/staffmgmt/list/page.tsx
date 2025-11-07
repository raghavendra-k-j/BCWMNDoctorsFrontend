import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { adminCreateStaffRoute } from "@/features/shared/routes/admin-routes";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { Stethoscope, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from "react-router";
import { findRouteTypeFromPath, StaffListRouteType } from "../../staffmgmt/route-type";
import { StaffListContext, useStaffListStore } from "./context";
import { FilterByRolePopover, FilterByStatusPopover, SearchBar } from "./header";
import { StaffListStore } from "./store";
import { StaffTableView } from "./table-view";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { formatStaffName } from "@/features/shared/utils/staff-id-fmt";

export default function StaffListPage() {
    const storeRef = useRef<StaffListStore | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const routeType = findRouteTypeFromPath(location.pathname);
    if (!storeRef.current || storeRef.current.routeType !== routeType) {
        storeRef.current = new StaffListStore({
            navigate: navigate,
            routeType: routeType,
        });
        storeRef.current.loadInitData();
    }
    const store = storeRef.current;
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
                    <FilterByStatusPopover />
                    <CreateButton
                        onClick={() => navigate(adminCreateStaffRoute)}
                        text={btnText}
                    />
                </AdminActionsGroup>
            </AdminPageHeaderBar>
            <AdminDataTableContainer>

                {/* Main Table */}
                <StaffTableView />

                {/* Activate and Deactivate Modals */}
                <Observer>
                    {() => {
                        if (store.changeStatusModalStaff) {
                            const staff: StaffListItem = store.changeStatusModalStaff;
                            if (store.changeStatusIsActivating) {
                                return (<div>Show Activate Dialog</div>);
                            }
                            else {
                                return (<DeactivateDialog
                                    title={t('deactivate_staff_dialog_title')}
                                    description={t('deactivate_staff_dialog_description', { staffName:  formatStaffName(staff.firstName, staff.lastName)})}
                                    onConfirm={(reason) => store.toggleStaffIsActiveStatus({ staffId: staff.id, isActive: false, reason })}
                                    onCancel={() => store.closeChangeStatusModal()}
                                    successMessage={t('deactivate_success')}
                                />);
                            }
                        }
                        return null;
                    }}
                </Observer>

            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}