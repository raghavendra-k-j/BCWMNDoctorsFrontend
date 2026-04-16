import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { RoleListItem } from "@/domain/usermgmt/models/role-mgmt-models";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { PageCrumb } from "@/features/common/app-layout";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { canCreateRole, canDeactivateRole, canEditRole, canViewRole } from "@/features/shared/permissions";
import { canShowDeactivateAction } from "../utils";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { SearchInput } from "@/ui/components/search-input";
import { infoToast } from "@/ui/components/toast";
import { Edit, Eye, Shield, ToggleLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { RoleUpsertMode } from "../upsert/store";
import { RoleUpsertView } from "../upsert/view";
import { RolesListContext, RolesListStore, useRolesListStore } from "./store";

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
            <PageForbidden />
        </AdminMain>);
    }

    return (
        <RolesListContext.Provider value={store}>
            <AdminMain scrollable={false}>

                {/* Header */}
                <AdminPageHeaderBar>

                    {/* Title */}
                    <AdminTitleGroup>
                        <PageCrumb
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
                        <span className="text-[length:var(--data-tabe-font-size-default)]">{role.name}</span>
                        {role.isDefault && !role.isSuperAdmin && <Badge variant="secondary">{t('listTable.badgeDefault')}</Badge>}
                        {role.isSuperAdmin && <Badge variant="primaryTonal">{t('listTable.badgeSuperAdmin')}</Badge>}
                    </div>
                ),
                width: { kind: "flex", weight: 1, min: 200 },
            },
            {
                id: "type",
                headerRenderFn: () => t('listTable.type'),
                cellRenderFn: (role: RoleListItem) => <span className="text-[length:var(--data-tabe-font-size-default)]">{role.type.label}</span>,
                width: { kind: "flex", weight: 1, min: 200 },
            },
            {
                id: "description",
                headerRenderFn: () => t('listTable.description'),
                cellRenderFn: (role: RoleListItem) => (
                    <div className="max-w-xs overflow-hidden">
                        <OverflowCell text={role.description ?? ""} />
                    </div>
                ),
                width: { kind: "flex", weight: 2, min: 200 },
            },
            {
                id: "totalUsers",
                headerRenderFn: () => t('listTable.staffCount'),
                cellRenderFn: (role: RoleListItem) => <span className="text-[length:var(--data-tabe-font-size-default)]">{role.totalStaff.toString()}</span>,
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "createdAt",
                headerRenderFn: () => t('listTable.createdAt'),
                cellRenderFn: (role: RoleListItem) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatDate(role.createdAt)}</span>,
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "isActive",
                headerRenderFn: () => t('listTable.status'),
                cellRenderFn: (role: RoleListItem) => <ActiveStatusBadge isActive={role.isActive} />,
                width: { kind: "flex", weight: 1, min: 140 },
            },
        ];

        const hasActions = canEditRole(store.actor.sessionRole) || canDeactivateRole(store.actor.sessionRole) || canViewRole(store.actor.sessionRole);
        if (hasActions) {
            baseColumns.push({
                id: "actions",
                headerRenderFn: () => "",
                cellRenderFn: (role: RoleListItem) => (
                    <ActionCell
                        actions={[
                            // View action - shown when user has view permission but not edit permission
                            ...(canViewRole(store.actor.sessionRole) && !canEditRole(store.actor.sessionRole) ? [{
                                label: t('action_view', { ns: commonNamespace }),
                                icon: Eye,
                                onClick: () => store.openRoleUpsertModal({ roleId: role.roleId, mode: RoleUpsertMode.READONLY })
                            }] : []),
                            // Edit action - shown when user has edit permission
                            ...(canEditRole(store.actor.sessionRole) ? [{
                                label: t('action_edit', { ns: commonNamespace }),
                                icon: Edit,
                                onClick: () => store.openRoleUpsertModal({ roleId: role.roleId })
                            }] : []),
                            // Deactivate action - shown when user has deactivate permission
                            ...(canShowDeactivateAction(role, store.actor.sessionRole) ? [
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
        <DataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.rolesListState.isInit}
                isLoading={() => store.rolesListState.isLoading}
                isError={() => store.rolesListState.isError}
                isLoaded={() => store.rolesListState.isLoaded}
                getError={() => store.rolesListState.error}
                getData={() => store.rolesList}
                onRowClick={(role: RoleListItem) => {
                    const canEdit = canEditRole(store.actor.sessionRole);
                    const canView = canViewRole(store.actor.sessionRole);
                    if (canEdit) {
                        store.openRoleUpsertModal({ roleId: role.roleId });
                    } else if (canView) {
                        store.openRoleUpsertModal({ roleId: role.roleId, mode: RoleUpsertMode.READONLY });
                    }
                }}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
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
        </DataTableContainer>
    );
}
