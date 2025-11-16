import { AppError } from '@/core/error/app-error';
import { formatDate, formatDateTime } from '@/core/utils/date-fmt';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { TwoColCell } from '@/features/shared/components/table-cells/two-col-cell';
import { Edit, Trash2 } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { apptMgmtNamespace } from '@/i18n/namespaces';
import { useApptMgmtListPageStore } from './store';

export function ApptMgmtTableView() {
    const store = useApptMgmtListPageStore();

    const { t } = useTranslation([apptMgmtNamespace]);
    const columns = useMemo<ColumnDef<ApptListItem>[]>(() => [
        {
            id: 'id',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_id`, 'ID'),
            cellRenderFn: (appt) => appt.apptId || '-',
        },
        {
            id: 'code',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_code`, 'Code'),
            cellRenderFn: (appt) => appt.apptCode,
            width: { kind: 'fixed', value: 120, min: 120 },
        },
        {
            id: 'patient',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_patient`, 'Patient'),
            cellRenderFn: (appt) => (
                <TwoColCell
                    primaryText={appt.patientName}
                    secondaryText={`UID: ${appt.apptUid}`}
                />
            ),
            width: { kind: 'flex', min: 180 },
        },
        {
            id: 'doctor',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_doctor`, 'Doctor'),
            cellRenderFn: (appt) => (
                <TwoColCell
                    primaryText={`${appt.doctorFirstName} ${appt.doctorLastName}`}
                />
            ),
            width: { kind: 'flex', min: 180 },
        },
        {
            id: 'slotStartsAt',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_slot_start`, 'Slot Start'),
            cellRenderFn: (appt) => appt.slotStartsAt ? formatDateTime(appt.slotStartsAt) : '-',
            width: { kind: 'fixed', value: 140, min: 140 },
        },
        {
            id: 'slotEndsAt',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_slot_end`, 'Slot End'),
            cellRenderFn: (appt) => appt.slotEndsAt ? formatDateTime(appt.slotEndsAt) : '-',
            width: { kind: 'fixed', value: 140, min: 140 },
        },
        {
            id: 'status',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_status`, 'Status'),
            cellRenderFn: (appt) => appt.status?.label ?? '-',
            width: { kind: 'fixed', value: 100, min: 100 },
        },
        {
            id: 'payment',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_payment`, 'Payment'),
            cellRenderFn: (appt) => appt.paymentStatus?.label ?? '-',
            width: { kind: 'fixed', value: 100, min: 100 },
        },
        {
            id: 'createdAt',
            headerRenderFn: () => t(`${apptMgmtNamespace}:column_created`, 'Created'),
            cellRenderFn: (appt) => appt.createdAt ? formatDate(appt.createdAt) : '-',
            width: { kind: 'fixed', value: 120, min: 120 },
        },
        {
            id: 'actions',
            headerRenderFn: () => t(`${apptMgmtNamespace}:actions`, 'Actions'),
            cellRenderFn: (appt) => (
                <ActionCell
                    actions={[
                        {
                            label: t(`${apptMgmtNamespace}:action_view`, 'View'),
                            icon: Edit,
                            onClick: () => {
                                store.navigateToAppointmentDetails(appt.apptId);
                            }
                        },
                        {
                            label: t(`${apptMgmtNamespace}:action_delete`, 'Delete'),
                            icon: Trash2,
                            onClick: () => console.log('Delete appointment', appt.apptId),
                            variant: 'destructive'
                        }
                    ]}
                />
            ),
            width: { kind: 'fixed', value: 80, min: 80 },
        },
    ], [store]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.apptListState.isInit}
                isLoading={() => store.apptListState.isLoading}
                isError={() => store.apptListState.isError}
                isLoaded={() => store.apptListState.isLoaded}
                getError={() => store.apptListState.error as any}
                getData={() => store.apptsList}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadAppointments()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty description="No appointments found" />
                )}
                onRowClick={(item) => store.navigateToAppointmentDetails(item.apptId)}
            />
            <Observer>
                {() => store.apptListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.apptsQueryRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}
