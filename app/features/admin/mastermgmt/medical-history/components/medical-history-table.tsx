"use client"

import type { MedicalHistoryMasterItem } from '@/domain/admin/medical-history-master/models';
import { useSessionStore } from '@/features/session/context';
import { ActiveStatusBadge } from '@/features/shared/components/badges/active-status-badge';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { canEditMedicalHistoryMasterData } from '@/features/shared/permissions/master-data-permissions';
import { commonNamespace, medicalHistoryNamespace } from '@/i18n/namespaces';
import { CheckCircle2, Edit, SearchX, XCircle } from 'lucide-react';
import { observer } from 'mobx-react-lite';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useMedicalHistoryStore } from '../context';
import { InlineEditableOrder } from './inline-editable-order';

export const MedicalHistoryTable = observer(() => {
    const store = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);
    const sessionStore = useSessionStore();
    const canEdit = canEditMedicalHistoryMasterData(sessionStore.adminUser.sessionRole);

    const columns = useMemo<ColumnDef<MedicalHistoryMasterItem>[]>(() => [
        {
            id: 'category',
            headerRenderFn: () => t('master.table.category'),
            cellRenderFn: (item) => <span >{item.category}</span>,
            width: { kind: 'flex', weight: 1.5 }
        },
        {
            id: 'displayName',
            headerRenderFn: () => t('master.table.display_name'),
            cellRenderFn: (item) => <span className="font-medium text-slate-800">{item.displayName}</span>,
            width: { kind: 'flex', weight: 2 }
        },

        {
            id: 'options',
            headerRenderFn: () => t('master.table.options'),
            cellRenderFn: (item) => <span title={item.options}>{item.options || "-"}</span>,
            width: { kind: 'flex', weight: 1.5 }
        },
        {
            id: 'displayDefault',
            headerRenderFn: () => t('master.table.default'),
            cellRenderFn: (item) => (
                <div className="flex justify-center w-full">
                    {item.displayDefault ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                        <XCircle className="w-5 h-5 text-slate-200" />
                    )}
                </div>
            ),
            width: { kind: 'fixed', value: 80 },
            align: 'center'
        },
        {
            id: 'displayOrder',
            headerRenderFn: () => t('master.table.order'),
            cellRenderFn: (item) => (
                canEdit ? <InlineEditableOrder
                    value={item.displayOrder}
                    itemId={item.id}
                    category={item.category}
                    onSave={(itemId, newOrder, category) => store.updateItemDisplayOrder(itemId, newOrder, category)}
                /> : <span>{item.displayOrder}</span>
            ),
            width: { kind: 'fixed', value: 100 },
            align: 'center'
        },
        {
            id: 'status',
            headerRenderFn: () => t('master.table.status'),
            cellRenderFn: (item) => (
                <ActiveStatusBadge isActive={item.active} />
            ),
            width: { kind: 'fixed', value: 100 },
            align: 'center'
        },
        {
            id: 'actions',
            headerRenderFn: () => t('master.table.actions'),
            cellRenderFn: (item) => (
                <div className="flex justify-end pr-2">
                    {canEdit && <ActionCell
                        actions={[
                            {
                                id: 'edit',
                                label: t('master.actions.edit'),
                                icon: Edit,
                                onClick: (e) => {
                                    e.stopPropagation();
                                    store.openUpsertDrawer(item.id);
                                }
                            },
                        ]}
                    />}
                </div>
            ),
            width: { kind: 'fixed', value: 80 },
            align: 'right',
            sticky: 'right'
        }
    ], [t, store, canEdit]);

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <DataTable
                columns={columns}
                isInit={() => store.listState.isInit}
                isLoading={() => store.listState.isLoading}
                isError={() => store.listState.isError}
                isLoaded={() => store.listState.isLoaded}
                getError={() => store.listState.error!}
                getData={() => store.items}
                errorRenderFn={(error) => (
                    <DataTableError
                        message={t('errors.load')}
                        description={error.message}
                        retryOptions={{
                            onRetry: () => store.loadList()
                        }}
                    />
                )}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        icon={<SearchX />}
                        messsage={t('master.no_items')}
                        description={t('master.no_items_description')}
                    />
                )}
                loadingRenderFn={() => (
                    <div className="flex justify-center items-center h-48 font-medium font-inter animate-pulse">
                        {t('status.loading')}
                    </div>
                )}
            />

            <DataTableFooter
                currentPage={store.currentPage}
                pageSize={store.pageSize}
                totalItems={store.res?.filteredCount ?? 0}
                onPageChange={(page) => store.changePage(page)}
                onPageSizeChange={(size) => store.changePageSize(size)}
            />
        </div>
    );
});
