import { AppError } from "@/core/error/app-error";
import { Bool3 } from "@/core/utils/bool3";
import { formatDate } from "@/core/utils/date-fmt";
import type { RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Edit, Shield, ToggleLeft, ToggleRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { AdminRolesListContext, useAdminRolesListStore } from "./context";
import { RoleUpsertMode } from "./role-upsert-store";
import { RoleUpsertView } from "./role-upsert-view";
import { AdminRolesListStore } from "./store";

export default function AdminRolesListPage() {
    const storeRef = useRef<AdminRolesListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminRolesListStore();
    }
    return (
        <AdminRolesListContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminRolesListContext.Provider>
    );
}

function PageInner() {
    const store = useAdminRolesListStore();
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);

    useEffect(() => {
        if (store.rolesListState.isInit) {
            store.loadRolesList();
        }
    }, [store]);

    return (
        <AdminFixedMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title={t('roles_page_title')}
                        icon={Shield}
                    />
                </AdminTitleGroup>
                <AdminActionsGroup>
                    <SearchInput
                        className="w-full max-w-md"
                        placeholder={t('roles_page_search_placeholder')}
                        onTextChanged={(text) => {
                            store.changeSearchQuery(text);
                        }}
                    />
                    <FilterByStatusPopover
                        isActive={() => store.filterIsActive}
                        onChange={(isActive) => store.changeIsActive(isActive)}
                    />
                    <CreateButton
                        text={t('roles_btn_create')}
                        onClick={() => store.openRoleUpsertModal({ mode: RoleUpsertMode.CREATE })}
                    />
                </AdminActionsGroup>
            </AdminPageHeaderBar>
            <AdminDataTableContainer>
                <RolesTable />
                <Observer>
                    {() => {
                        if (store.upsertModalIsOpen) {
                            return (<RoleUpsertView
                                roleId={store.upsertId}
                                onClose={() => { 
                                    store.closeUpsertModal(); 
                                }}
                                onSave={(savedId) => { 
                                    store.closeUpsertModal();
                                    store.loadRolesList();
                                }}
                                mode={store.upsertModalOpenMode!}
                            />);
                        }
                        return null;
                    }}
                </Observer>
            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}

function RolesTable() {
    const store = useAdminRolesListStore();
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);
    const columns = useMemo<ColumnDef<RoleListItem>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => t('roles_table_col_name'),
            cellRenderFn: (role: RoleListItem) => role.name,
            width: { kind: "flex", weight: 1, min: 200 },
        },
        {
            id: "type",
            headerRenderFn: () => t('roles_table_col_type'),
            cellRenderFn: (role: RoleListItem) => role.type.label,
            width: { kind: "flex", weight: 1, min: 200 },
        },
        {
            id: "description",
            headerRenderFn: () => t('roles_table_col_description'),
            cellRenderFn: (role: RoleListItem) => role.description,
            width: { kind: "flex", weight: 2, min: 200 },
        },
        {
            id: "totalUsers",
            headerRenderFn: () => t('roles_table_col_staff_count'),
            cellRenderFn: (role: RoleListItem) => role.totalUsers.toString(),
            width: { kind: "flex", weight: 1, min: 120 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => t('roles_table_col_created_at'),
            cellRenderFn: (role: RoleListItem) => formatDate(role.createdAt),
            width: { kind: "flex", weight: 1, min: 140 },
        },
        {
            id: "isActive",
            headerRenderFn: () => t('roles_table_col_status'),
            cellRenderFn: (role: RoleListItem) => <ActiveStatusBadge isActive={role.isActive} />,
            width: { kind: "flex", weight: 1, min: 140 },
        },
        {
            id: "actions",
            headerRenderFn: () => t('roles_table_col_actions'),
            cellRenderFn: (role: RoleListItem) => (
                <ActionCell
                    actions={[
                        {
                            label: t('action_edit', { ns: commonNamespace }),
                            icon: Edit,
                            onClick: () => store.openRoleUpsertModal({
                                roleId: role.id,
                                mode: RoleUpsertMode.EDIT
                            })
                        },
                        ...(role.isActive ? [
                            {
                                label: t('action_deactivate', { ns: commonNamespace }),
                                icon: ToggleLeft,
                                onClick: () => store.openActivateModal({
                                    roleId: role.id,
                                    isActionActivate: Bool3.TRUE,
                                }),
                                variant: "destructive" as const
                            }
                        ] : [
                            {
                                label: t('action_activate', { ns: commonNamespace }),
                                icon: ToggleRight,
                                onClick: () => store.openActivateModal({
                                    roleId: role.id,
                                    isActionActivate: Bool3.FALSE,
                                }),
                            }
                        ])
                    ]}
                />
            ),
            width: { kind: "flex", weight: 1, min: 80 },
        },
    ], []);
    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.rolesListState.isInit}
                isLoading={() => store.rolesListState.isLoading}
                isError={() => store.rolesListState.isError}
                isLoaded={() => store.rolesListState.isLoaded}
                getError={() => store.rolesListState.error as any}
                getData={() => store.rolesList}
                onRowClick={(role: RoleListItem) => store.openRoleUpsertModal({
                    roleId: role.id,
                    mode: RoleUpsertMode.EDIT
                })}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadRolesList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description={store.hasSearchOrFilter ?
                            t('roles_empty_no_search_results') :
                            t('roles_empty_no_data')
                        }
                    />
                )}
            />
            <Observer>
                {() => store.rolesListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.rolesPagedRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}