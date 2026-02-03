import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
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
import { canCreateRole, canDeactivateRole, canEditRole, canViewRole } from "@/features/shared/permissions";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { SearchInput } from "@/ui/components/search-input";
import { infoToast } from "@/ui/components/toast";
import { Edit, Shield, ToggleLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RoleUpsertView } from "../upsert/view";
import { RolesListContext, RolesListStore, useRolesListStore } from "./store";
import { logger } from "@/core/utils/logger";

export default function RolesListPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);
    const store = useMemo(() => new RolesListStore({ sessionStore, t }), [sessionStore, t]);


    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    if (!canViewRole(sessionStore.adminUser.sessionRole)) {
        return (<AdminMain scrollable={true} centered={true}>
            <AdminPageForbidden />
        </AdminMain>);
    }

    return (
        <RolesListContext.Provider value={store}>
            <AdminMain scrollable={false}>

                {/* Header */}
                <AdminPageHeaderBar>

                    {/* Title */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('listPage.title')}
                            icon={Shield}
                        />
                    </AdminTitleGroup>

                    {/* Actions */}
                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('listPage.searchPlaceholder')}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <FilterByStatusPopover
                            isActive={() => store.statusFilter}
                            onChange={(isActive) => store.changeStatusFilter(isActive)}
                        />
                        {canCreateRole(store.actor.sessionRole) && (
                            <CreateButton
                                text={t('upsert.actionCreate')}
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
                        if (!modalState || !modalState.isOpen) {
                            return null;
                        }
                        return (<RoleUpsertView
                            roleId={modalState.roleId}
                            mode={modalState.mode!}
                            onClose={() => store.closeUpsertModal()}
                            onSave={(savedRoleId: string) => {
                                store.closeUpsertModal();
                                const currentRoleId = sessionStore.adminUser.sessionRole.roleId;

                                if (savedRoleId === currentRoleId) {
                                    infoToast(t('upsert.messages.reloadNotification'));
                                    window.location.reload();
                                } else {
                                    store.resetAndLoadRolesList();
                                }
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
                                title={t('listPage.deactivate.title')}
                                onConfirm={(reason) => store.deactivateRole(role.roleId, reason)}
                                onCancel={() => store.closeDeactivateRoleModal()}
                                successMessage={t('listPage.deactivate.success')}
                                onSuccess={() => {
                                    store.closeDeactivateRoleModal();
                                    store.resetAndLoadRolesList();
                                }}
                            />);
                        }
                        return null;
                    }}
                </Observer>


            </AdminMain>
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
                headerRenderFn: () => t('listTable.name'),
                cellRenderFn: (role: RoleListItem) => (
                    <div className="flex items-center gap-2">
                        <span>{role.name}</span>
                        {role.isDefault && <Badge variant="secondary">{t('listTable.badgeDefault')}</Badge>}
                    </div>
                ),
                width: { kind: "flex", weight: 1, min: 200 },
            },
            {
                id: "type",
                headerRenderFn: () => t('listTable.type'),
                cellRenderFn: (role: RoleListItem) => role.type.label,
                width: { kind: "flex", weight: 1, min: 200 },
            },
            {
                id: "description",
                headerRenderFn: () => t('listTable.description'),
                cellRenderFn: (role: RoleListItem) => role.description,
                width: { kind: "flex", weight: 2, min: 200 },
            },
            {
                id: "totalUsers",
                headerRenderFn: () => t('listTable.staffCount'),
                cellRenderFn: (role: RoleListItem) => role.totalStaff.toString(),
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "createdAt",
                headerRenderFn: () => t('listTable.createdAt'),
                cellRenderFn: (role: RoleListItem) => formatDate(role.createdAt),
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "isActive",
                headerRenderFn: () => t('listTable.status'),
                cellRenderFn: (role: RoleListItem) => <ActiveStatusBadge isActive={role.isActive} />,
                width: { kind: "flex", weight: 1, min: 140 },
            },
        ];

        const hasActions = canEditRole(store.actor.sessionRole) || canDeactivateRole(store.actor.sessionRole);
        if (hasActions) {
            baseColumns.push({
                id: "actions",
                headerRenderFn: () => "",
                cellRenderFn: (role: RoleListItem) => (
                    <ActionCell
                        actions={[
                            ...(canEditRole(store.actor.sessionRole) ? [{
                                label: t('action_edit', { ns: commonNamespace }),
                                icon: Edit,
                                onClick: () => store.openRoleUpsertModal({ roleId: role.roleId, })
                            }] : []),
                            ...(role.isActive && !role.isDefault && canDeactivateRole(store.actor.sessionRole) ? [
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
                onRowClick={(role: RoleListItem) => {
                    if (canEditRole(store.actor.sessionRole)) {
                        store.openRoleUpsertModal({ roleId: role.roleId });
                    }
                }}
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
                            t('listPage.empty.noSearchResults') :
                            t('listPage.empty.noData')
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