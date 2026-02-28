import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { type MedHistoryMasterListItem } from "@/domain/medical-history/models/med-history-master";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { canCreateMedicalHistoryMasterData, canDeleteMedicalHistoryMasterData, canEditMedicalHistoryMasterData, canViewMedicalHistoryMasterData } from "@/features/shared/permissions/master-data-permissions";
import { baseNamespace, medHistoryMasterNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";
import { CircleCheck, CircleX, ClipboardList, Pencil, Plus, ToggleLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { MedHistoryListFilter } from "./list-filter";
import { MedHistoryMasterListContext, MedHistoryMasterListStore, useMedHistoryMasterListStore } from "./store";
import { MedHistoryUpsertModal } from "./upsert-modal";

export default function MedHistoryMasterListPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([medHistoryMasterNamespace, baseNamespace]);
    const store = useMemo(() => new MedHistoryMasterListStore({ sessionStore, t }), [sessionStore, t]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    if (!canViewMedicalHistoryMasterData(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <MedHistoryMasterListContext.Provider value={store}>
            <AdminMain scrollable={false}>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('listPage.pageTitle')}
                            icon={ClipboardList}
                        />
                    </AdminTitleGroup>
                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('listPage.searchPlaceholder')}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <MedHistoryListFilter />
                        {canCreateMedicalHistoryMasterData(sessionStore.adminUser.sessionRole) && (
                            <Button onClick={() => store.openCreateModal()}>
                                <Plus className="size-4 mr-1" />
                                {t('actions.create', { ns: baseNamespace })}
                            </Button>
                        )}
                    </AdminActionsGroup>
                </AdminPageHeaderBar>

                <DataTableContainer>
                    <MedHistoryMasterTable />
                    <Observer>
                        {() => {
                            if (store.listState.isLoaded) {
                                return (
                                    <DataTableFooter
                                        currentPage={store.listData.pageNumber}
                                        pageSize={store.listData.pageSize}
                                        totalItems={store.listData.totalElements}
                                        onPageChange={(page) => store.changePage(page)}
                                        onPageSizeChange={(size) => store.changePageSize(size)}
                                    />
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </DataTableContainer>

                {/* Deactivate Modal */}
                <Observer>
                    {() => {
                        if (store.deactivatingItem) {
                            return (
                                <DeactivateDialog
                                    title={t('listPage.deactivate.title')}
                                    onConfirm={(reason) => store.deactivateItem(store.deactivatingItem!.medHistoryMasterId, reason)}
                                    onCancel={() => store.setDeactivatingItem(null)}
                                    successMessage={t('listPage.deactivate.successMessage')}
                                    onSuccess={() => {
                                        store.setDeactivatingItem(null);
                                        store.resetAndLoadList();
                                    }}
                                />
                            );
                        }
                        return null;
                    }}
                </Observer>

                {/* Upsert Modal */}
                <Observer>
                    {() => (
                        store.upsertModalOpen ? (
                            <MedHistoryUpsertModal
                                open={store.upsertModalOpen}
                                mode={store.editingItemId ? "edit" : "create"}
                                medHistoryMasterId={store.editingItemId ?? undefined}
                                onSave={() => store.onUpsertSaved()}
                                onClose={() => store.closeUpsertModal()}
                                t={t}
                            />
                        ) : null
                    )}
                </Observer>
            </AdminMain>
        </MedHistoryMasterListContext.Provider>
    );
}

function MedHistoryMasterTable() {
    const store = useMedHistoryMasterListStore();
    const { t } = useTranslation([medHistoryMasterNamespace, baseNamespace]);

    const columns = useMemo<ColumnDef<MedHistoryMasterListItem>[]>(() => [
        {
            id: 'category',
            headerRenderFn: () => t('listPage.colCategoryLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.categorySort === 'ASC' ? AscDescSortValue.ASC : store.categorySort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('category', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => <OverflowCell text={item.category.label} />,
            width: { kind: 'auto', whitespace: 'nowrap', min: 160, max: 200 },
        },
        {
            id: 'name',
            headerRenderFn: () => t('listPage.colNameLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.nameSort === 'ASC' ? AscDescSortValue.ASC : store.nameSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('name', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => <OverflowCell text={item.name} className="font-medium text-slate-800" />,
            width: { kind: 'auto', whitespace: 'nowrap', min: 160, max: 250 },
        },
        {
            id: 'options',
            headerRenderFn: () => t('listPage.colOptionsLabel'),
            cellRenderFn: (item) => (
                <OverflowCell
                    text={item.options && item.options.length > 0 ? item.options.map(o => o.name).join(', ') : '-'}
                />
            ),
            width: { kind: 'auto', whitespace: 'nowrap', min: 160, max: 300 },
        },
        {
            id: 'displayDefault',
            headerRenderFn: () => t('listPage.colDisplayDefaultLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.displayDefaultSort === 'ASC' ? AscDescSortValue.ASC : store.displayDefaultSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('displayDefault', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => (
                <div className="flex justify-center">
                    {item.displayDefault
                        ? <CircleCheck size={18} className="text-emerald-500" />
                        : <CircleX size={18} className="text-neutral-400" />}
                </div>
            ),
            align: 'center',
            width: { kind: 'auto', whitespace: 'nowrap'},
        },
        {
            id: 'displayOrder',
            headerRenderFn: () => t('listPage.colDisplayOrderLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.displayOrderSort === 'ASC' ? AscDescSortValue.ASC : store.displayOrderSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('displayOrder', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => <span>{item.displayOrder}</span>,
            width: { kind: 'auto', whitespace: 'nowrap', max: 240 },
        },
        {
            id: 'isActive',
            headerRenderFn: () => t('listPage.colStatusLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.isActiveSort === 'ASC' ? AscDescSortValue.ASC : store.isActiveSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('isActive', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => <ActiveStatusBadge isActive={item.isActive} />,
            width: { kind: 'auto', whitespace: 'nowrap' },
        },
        {
            id: 'createdAt',
            headerRenderFn: () => t('listPage.colCreatedAtLabel'),
            headerTrailing: (
                <AscDescSort
                    value={store.createdAtSort === 'ASC' ? AscDescSortValue.ASC : store.createdAtSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                    onChange={(v) => store.changeSort('createdAt', v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                />
            ),
            cellRenderFn: (item) => <span>{formatDate(item.createdAt)}</span>,
            width: { kind: 'auto', whitespace: 'nowrap' },
        },
        ...(canEditMedicalHistoryMasterData(store.actor.sessionRole) || canDeleteMedicalHistoryMasterData(store.actor.sessionRole) ? [{
            id: 'actions',
            headerRenderFn: () => '',
            cellRenderFn: (item: MedHistoryMasterListItem) => (
                <ActionCell
                    actions={[
                        ...(canEditMedicalHistoryMasterData(store.actor.sessionRole) ? [{
                            label: t('actions.edit', { ns: baseNamespace }),
                            icon: Pencil,
                            onClick: () => store.openEditModal(item),
                        }] : []),
                        ...(canDeleteMedicalHistoryMasterData(store.actor.sessionRole) ? [{
                            label: t('actions.deactivate', { ns: baseNamespace }),
                            icon: ToggleLeft,
                            onClick: () => store.setDeactivatingItem(item),
                            variant: "destructive" as const,
                        }] : []),
                    ]}
                />
            ),
            sticky: "right",
            width: { kind: 'auto', whitespace: 'nowrap', max: 80 },
        }] as ColumnDef<MedHistoryMasterListItem>[] : []),
    ], [t, store]);

    return (
        <DataTable
            columns={columns}
            isInit={() => store.listState.isInit}
            isLoading={() => store.listState.isLoading}
            isError={() => store.listState.isError}
            isLoaded={() => store.listState.isLoaded}
            getError={() => store.listState.error}
            getData={() => store.listData.content}
            errorRenderFn={(error) => {
                const appError = toAppError(error);
                return (
                    <DataTableError
                        message={appError.message}
                        description={appError.description}
                        retryOptions={{ onRetry: () => store.loadList() }}
                    />
                );
            }}
            emptyRenderFn={() => (
                <DataTableEmpty
                    description={store.hasSearch ?
                        t('listPage.noMatchMessage') :
                        t('listPage.emptyMessage')
                    }
                />
            )}
        />
    );
}