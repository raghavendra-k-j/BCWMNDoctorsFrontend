import { toAppError } from '@/core/error/app-error-factory';
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from '@/core/utils/name';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { AppointmentPaymentStatusBadge } from '@/features/shared/components/badges/appointment-payment-status-badge';
import { AppointmentStatusBadge } from '@/features/shared/components/badges/appointment-status-badge';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { apptMgmtNamespace } from '@/i18n/namespaces';
import { Edit } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { useMemo } from 'react';
import { useAllApptsListStore } from './store';

export function ApptsListTable() {
    const store = useAllApptsListStore();
    const t = store.t;

    const columns = useMemo<ColumnDef<ApptListItem>[]>(() => [
        {
            id: 'apptCode',
            headerRenderFn: () => t("appt_list_col_appt_code", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => appt.apptCode,
            width: { kind: 'flex', weight: 1, min: 200 },
        },
        {
            id: 'patient',
            headerRenderFn: () => t("appt_list_col_patient_name", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => appt.patientName,
            width: { kind: 'flex', weight: 1, min: 200 },
        },
        {
            id: 'doctor',
            headerRenderFn: () => t("appt_list_col_doctor_name", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => formatFullName(appt.doctorFirstName, appt.doctorLastName),
            width: { kind: 'flex', weight: 1, min: 200 },
        },
        {
            id: 'apptDate',
            headerRenderFn: () => t("appt_list_col_appt_date", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => formatDate(appt.slotStartsAt),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'startTime',
            headerRenderFn: () => t("appt_list_col_start_time", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => formatTime(appt.slotStartsAt),
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'endTime',
            headerRenderFn: () => t("appt_list_col_end_time", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => formatTime(appt.slotEndsAt),
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        // {
        //     id: 'dateTime',
        //     headerRenderFn: () => t("appt_list_col_date_time", { ns: apptMgmtNamespace }),
        //     cellRenderFn: (appt) => (
        //         <div className="flex flex-col">
        //             <span>{formatDate(appt.slotStartsAt)}</span>
        //             <span className="text-sm text-secondary">
        //                 {formatTime(appt.slotStartsAt)} - {formatTime(appt.slotEndsAt)}
        //             </span>
        //         </div>
        //     ),
        //     width: { kind: 'flex', weight: 1, min: 180 },
        // },
        {
            id: 'status',
            headerRenderFn: () => t("appt_list_col_status", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => (<AppointmentStatusBadge status={appt.status} />),
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'paymentStatus',
            headerRenderFn: () => t("appt_list_col_payment_status", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => (<AppointmentPaymentStatusBadge status={appt.paymentStatus} />),
            width: { kind: 'flex', weight: 1, min: 140 },
        },
        {
            id: 'actions',
            headerRenderFn: () => t("appt_list_col_actions", { ns: apptMgmtNamespace }),
            sticky: "right",
            width: { kind: 'flex', value: 80, min: 80 },
            cellRenderFn: (appt) => (<ActionCell
                actions={[
                    {
                        label: t("appt_list_action_view", { ns: apptMgmtNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToAppointmentDetails(appt.apptId) }
                    },
                ]}
            />),
        }
    ], [store]);

    return (
        <AdminDataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.apptsListState.isInit}
                isLoading={() => store.apptsListState.isLoading}
                isError={() => store.apptsListState.isError}
                isLoaded={() => store.apptsListState.isLoaded}
                getError={() => store.apptsListState.error}
                getData={() => store.apptsListState.value.content}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadAppts() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    let description: string;
                    if (store.hasSearchOrFilters) {
                        description = t("all_appts_list_no_results_description", { ns: apptMgmtNamespace });
                    }
                    else {
                        description = t("all_appts_list_no_data_description", { ns: apptMgmtNamespace });
                    }
                    return (
                        <DataTableEmpty
                            description={description}
                        />
                    );
                }}
                onRowClick={(item) => store.navigateToAppointmentDetails(item.apptId)}
            />
            {/* Footer */}
            <Observer>
                {() => store.apptsListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.apptListStateValue.totalElements}
                        onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                        onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                    />
                ) : null}
            </Observer>
        </AdminDataTableContainer>
    );
}
