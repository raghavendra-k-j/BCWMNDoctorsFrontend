import { AppError } from "@/core/error/app-error";
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { AdminCurrencyCell } from "@/features/shared/components/table-cells/currency-cell";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useDoctorFeeListStore } from "./store";
import { commonNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { PowerOff, Percent } from "lucide-react";
import { useTranslation } from "react-i18next";

export function DoctorFeesTableView() {
    const store = useDoctorFeeListStore();
    const { t } = useTranslation([staffMgmtNamespace, commonNamespace]);

    const columns = useMemo<ColumnDef<DoctorFeeListItem>[]>(() => [
        {
            id: 'feeType',
            headerRenderFn: () => t('fee_list_column_fee_type', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => item.feeType,
            width: { kind: 'flex', min: 200 },
            sticky: 'left',
        },
        {
            id: 'amount',
            headerRenderFn: () => t('fee_list_column_amount', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => <AdminCurrencyCell value={item.amount} />, // currency cell exists
            width: { kind: 'fixed', value: 120, min: 120 },
        },
        {
            id: 'minAmount',
            headerRenderFn: () => t('fee_list_column_min_amount', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => item.minAmount?.toString() ?? '-',
            width: { kind: 'fixed', value: 120, min: 120 },
        },
        {
            id: 'maxAmount',
            headerRenderFn: () => t('fee_list_column_max_amount', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => item.maxAmount?.toString() ?? '-',
            width: { kind: 'fixed', value: 120, min: 120 },
        },
        {
            id: 'isCustom',
            headerRenderFn: () => t('is_custom', { ns: commonNamespace }),
            cellRenderFn: (item) => item.isCustom ? t('yes') : t('no'),
            width: { kind: 'fixed', value: 80, min: 80 },
        },
        {
            id: 'displayOrder',
            headerRenderFn: () => t('fee_list_column_display_order', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => item.displayOrder?.toString() ?? '-',
            width: { kind: 'fixed', value: 100, min: 100 },
        },
        {
            id: 'isDefault',
            headerRenderFn: () => t('fee_list_column_is_default', { ns: staffMgmtNamespace }),
            cellRenderFn: (item) => item.isDefault ? t('yes') : t('no'),
            width: { kind: 'fixed', value: 100, min: 100 },
        },
        {
            id: 'isActive',
            headerRenderFn: () => t('status', { ns: commonNamespace }),
            cellRenderFn: (item) => (<ActiveStatusBadge isActive={item.isActive} />),
            width: { kind: 'fixed', value: 120, min: 100 },
        },
        {
            id: 'actions',
            headerRenderFn: () => t('actions', { ns: commonNamespace }),
            cellRenderFn: (item) => (
                <ActionCell
                    actions={[
                        item.isActive ? {
                            label: t('action_deactivate', { ns: commonNamespace }),
                            icon: PowerOff,
                            onClick: (e) => store.setDeactivatingFee(item.feeId),
                            variant: 'destructive',
                        } : undefined,
                    ].filter(Boolean) as any}
                />
            ),
            width: { kind: 'fixed', value: 120, min: 120 },
        },
    ], [store]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.feesState.isInit}
                isLoading={() => store.feesState.isLoading}
                isError={() => store.feesState.isError}
                isLoaded={() => store.feesState.isLoaded}
                getError={() => store.feesState.error as any}
                getData={() => store.feesState.value ?? []}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadFees() }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty description={t('staff_fee_list_no_fees', { ns: staffMgmtNamespace })} />
                )}
                onRowClick={(item) => { /* maybe open details in future */ }}
            />

            <Observer>
                {() => store.feesState.isLoaded ? (
                    <DataTableFooter
                        // no pagination for now
                        currentPage={0}
                        pageSize={0}
                        totalItems={store.feesState.value ? store.feesState.value.length : 0}
                        onPageChange={() => { }}
                        onPageSizeChange={() => { }}
                    />
                ) : null}
            </Observer>
        </>
    );
}
