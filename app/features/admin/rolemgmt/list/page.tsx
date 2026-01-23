import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { canCreateRole, canDeactivateRole, canEditRole, canViewRole } from "@/features/shared/permission/staffmgmt";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Edit, Shield, ToggleLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RoleUpsertView } from "../upsert/view";
import { RolesListContext, RolesListStore, useRolesListStore } from "./store";

export default function RolesListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<RolesListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new RolesListStore({ sessionStore });
    }
    const store = storeRef.current;
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);

    useEffect(() => {
        if (store.rolesListState.isInit) {
            store.loadRolesList();
        }
    }, []);

    if (!canViewRole(store.currentActor)) {
        return (<AdminPageForbidden />);
    }

    return (
        <RolesListContext.Provider value={store}>
            <AdminFixedMain>

                {/* Header */}
                <AdminPageHeaderBar>

                    {/* Title */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('roles_page_title')}
                            icon={Shield}
                        />
                    </AdminTitleGroup>

                    {/* Actions */}
                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('roles_page_search_placeholder')}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <FilterByStatusPopover
                            isActive={() => store.statusFilter}
                            onChange={(isActive) => store.changeStatusFilter(isActive)}
                        />
                        {canCreateRole(store.currentActor) && (
                            <CreateButton
                                text={t('roles_btn_create')}
                                onClick={() => store.openRoleUpsertModal()}
                            />
                        )}
                    </AdminActionsGroup>

                </AdminPageHeaderBar>

                {/* Table */}
                <RolesTable />


                {/* Upsert Modal */}
                <Observer>
                    {() => {
                        const modalState = store.upsertModalState;
                        if (!modalState?.isOpen) {
                            return null;
                        }
                        return (<RoleUpsertView
                            roleId={modalState.roleId}
                            mode={modalState.mode!}
                            onClose={() => store.closeUpsertModal()}
                            onSave={() => {
                                store.closeUpsertModal();
                                store.resetAndLoadRolesList()
                            }}
                        />);
                    }}
                </Observer>


                {/* Deactivate Modal */}
                <Observer>
                    {() => {
                        if (store.deactivatingRole) {
                            const role = store.deactivatingRole;
                            return (<DeactivateDialog
                                title="Deactivate Role"
                                onConfirm={(reason) => store.deactivateRole(role.roleId, reason)}
                                onCancel={() => store.closeDeactivateRoleModal()}
                                successMessage="Role deactivated successfully."
                                onSuccess={() => {
                                    store.closeDeactivateRoleModal();
                                    store.resetAndLoadRolesList();
                                }}
                            />);
                        }
                        return null;
                    }}
                </Observer>


            </AdminFixedMain>
        </RolesListContext.Provider>
    );
}



function RolesTable() {
    const store = useRolesListStore();
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);
    const columns = useMemo<ColumnDef<RoleListItem>[]>(() => {
        const baseColumns: ColumnDef<RoleListItem>[] = [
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
                cellRenderFn: (role: RoleListItem) => role.totalStaff.toString(),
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
        ];

        const hasActions = canEditRole(store.currentActor) || canDeactivateRole(store.currentActor);
        if (hasActions) {
            baseColumns.push({
                id: "actions",
                headerRenderFn: () => t('roles_table_col_actions'),
                cellRenderFn: (role: RoleListItem) => (
                    <ActionCell
                        actions={[
                            ...(canEditRole(store.currentActor) ? [{
                                label: t('action_edit', { ns: commonNamespace }),
                                icon: Edit,
                                onClick: () => store.openRoleUpsertModal({ roleId: role.roleId, })
                            }] : []),
                            ...(role.isActive && canDeactivateRole(store.currentActor) ? [
                                {
                                    label: t('action_deactivate', { ns: commonNamespace }),
                                    icon: ToggleLeft,
                                    onClick: () => store.openDeactivateRoleModal(role),
                                    variant: "destructive" as const
                                }
                            ] : [])
                        ]}
                    />
                ),
                width: { kind: "flex", weight: 1, min: 80 },
            });
        }

        return baseColumns;
    }, [t, store]);
    return (
        <AdminDataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.rolesListState.isInit}
                isLoading={() => store.rolesListState.isLoading}
                isError={() => store.rolesListState.isError}
                isLoaded={() => store.rolesListState.isLoaded}
                getError={() => store.rolesListState.error}
                getData={() => store.rolesList}
                onRowClick={(role: RoleListItem) => store.openRoleUpsertModal({ roleId: role.roleId })}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadRolesList() }}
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
                        totalItems={store.rolesRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>

        </AdminDataTableContainer>
    );
}