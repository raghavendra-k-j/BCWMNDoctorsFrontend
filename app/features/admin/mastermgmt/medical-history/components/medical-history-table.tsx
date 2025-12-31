"use client"

import React, { useMemo } from 'react';
import { observer } from 'mobx-react-lite';
import { useMedicalHistoryStore } from '../context';
import { CheckCircle2, XCircle, Edit, Trash2 } from 'lucide-react';
import { DataTable, type ColumnDef, DataTableFooter } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { useTranslation } from 'react-i18next';
import { medicalHistoryNamespace, commonNamespace } from '@/i18n/namespaces';
import type { MedicalHistoryMasterItem } from '@/domain/admin/medical-history-master/models';
import { SearchX } from 'lucide-react';

export const MedicalHistoryTable = observer(() => {
    const store = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);

    const columns = useMemo<ColumnDef<MedicalHistoryMasterItem>[]>(() => [
        // ... (columns remain the same)
        {
            id: 'category',
            headerRenderFn: () => t('master.table.category', { defaultValue: 'Category' }),
            cellRenderFn: (item) => <span className="font-medium text-slate-600">{item.category}</span>,
            width: { kind: 'flex', weight: 1.5 }
        },
        {
            id: 'displayName',
            headerRenderFn: () => t('master.table.display_name', { defaultValue: 'Display Name' }),
            cellRenderFn: (item) => <span className="font-medium text-slate-800">{item.displayName}</span>,
            width: { kind: 'flex', weight: 2 }
        },
        {
            id: 'inputType',
            headerRenderFn: () => t('master.table.input_type', { defaultValue: 'Input Type' }),
            cellRenderFn: (item) => (
                <span className="text-slate-600 text-sm">
                    {item.inputType}
                </span>
            ),
            width: { kind: 'flex', weight: 1 }
        },
        {
            id: 'options',
            headerRenderFn: () => t('master.table.options', { defaultValue: 'Options' }),
            cellRenderFn: (item) => <span className="truncate block max-w-[150px] text-slate-500" title={item.options}>{item.options || "-"}</span>,
            width: { kind: 'flex', weight: 1.5 }
        },
        {
            id: 'displayDefault',
            headerRenderFn: () => t('master.table.default', { defaultValue: 'Default' }),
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
            headerRenderFn: () => t('master.table.order', { defaultValue: 'Order' }),
            cellRenderFn: (item) => <span className="font-medium text-slate-700">{item.displayOrder}</span>,
            width: { kind: 'fixed', value: 80 },
            align: 'center'
        },
        {
            id: 'status',
            headerRenderFn: () => t('master.table.status', { defaultValue: 'Status' }),
            cellRenderFn: (item) => (
                <span className={item.active ? "text-emerald-600 font-medium" : "text-rose-600 font-medium"}>
                    {item.active ? t('master.filters.active', { defaultValue: 'Active' }) : t('master.filters.inactive', { defaultValue: 'Inactive' })}
                </span>
            ),
            width: { kind: 'fixed', value: 100 },
            align: 'center'
        },
        {
            id: 'actions',
            headerRenderFn: () => t('master.table.actions', { defaultValue: 'Actions' }),
            cellRenderFn: (item) => (
                <div className="flex justify-end pr-2">
                    <ActionCell
                        actions={[
                            {
                                id: 'edit',
                                label: t('master.actions.edit', { defaultValue: 'Edit' }),
                                icon: Edit,
                                onClick: (e) => {
                                    e.stopPropagation();
                                    store.openUpsertDrawer(item.id);
                                }
                            },
                        ]}
                    />
                </div>
            ),
            width: { kind: 'fixed', value: 80 },
            align: 'right',
            sticky: 'right'
        }
    ], [t, store]);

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
                        message={t('errors.load', { defaultValue: 'Failed to load data' })}
                        description={error.message}
                        retryOptions={{
                            onRetry: () => store.loadList()
                        }}
                    />
                )}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        icon={<SearchX className="size-12 text-slate-300" />}
                        messsage={t('master.no_items', { defaultValue: 'No items found' })}
                        description={t('master.no_items_description', { defaultValue: 'Try adjusting your filters or search query.' })}
                    />
                )}
                loadingRenderFn={() => (
                    <div className="flex justify-center items-center h-48 text-slate-500 font-medium font-inter animate-pulse">
                        {t('status.loading', { defaultValue: 'Loading history items...' })}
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
