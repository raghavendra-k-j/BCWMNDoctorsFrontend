import { toAppError } from '@/core/error/app-error-factory';
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from '@/core/utils/name';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { ApptPaymentStatusBadge } from '@/features/shared/components/badges/appt-payment-status-badge';
import { AppointmentStatusBadge } from '@/features/shared/components/badges/appt-status-badge';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { apptMgmtOldNamespace } from '@/i18n/namespaces';
import { canManagePatientRecords } from '@/features/shared/permission/patientmgmt';
import { Edit, UploadCloud } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { useMemo } from 'react';
import { useAllApptsListStore } from './store';

export function ApptsListTable() {
    const store = useAllApptsListStore();
    const t = store.t;
    const roleType = store.actor.sessionRole.type;
    const isDoctor = roleType.isDoctor;

    const baseColumns: ColumnDef<ApptListItem>[] = [
        {
            id: 'apptCode',
            headerRenderFn: () => t("appt_list_col_appt_code", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => appt.apptCode,
            width: { kind: 'flex', weight: 1, min: 200 },
        },
        {
            id: 'patient',
            headerRenderFn: () => t("appt_list_col_patient_name", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => appt.patientName,
            width: { kind: 'flex', weight: 1, min: 200 },
        },
    ];

    const doctorColumn: ColumnDef<ApptListItem> = {
        id: 'doctor',
        headerRenderFn: () => t("appt_list_col_doctor_name", { ns: apptMgmtOldNamespace }),
        cellRenderFn: (appt) => formatFullName(appt.doctorFirstName, appt.doctorLastName),
        width: { kind: 'flex', weight: 1, min: 200 },
    };

    const endColumns: ColumnDef<ApptListItem>[] = [
        {
            id: 'apptDate',
            headerRenderFn: () => t("appt_list_col_appt_date", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => formatDate(appt.slotStartsAt),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'startTime',
            headerRenderFn: () => t("appt_list_col_start_time", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => formatTime(appt.slotStartsAt),
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'endTime',
            headerRenderFn: () => t("appt_list_col_end_time", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => formatTime(appt.slotEndsAt),
            width: { kind: 'flex', weight: 1, min: 120 },
        },

        {
            id: 'haveMedicalRecords',
            headerRenderFn: () => t("list.columns.medical.records", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => (appt.haveMedicalRecords ? t("list.status.yes", { ns: apptMgmtOldNamespace }) : t("list.status.no", { ns: apptMgmtOldNamespace })),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'reportsUploaded',
            headerRenderFn: () => t("list.columns.reports.uploaded", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => (appt.reportsUploaded ? t("list.status.yes", { ns: apptMgmtOldNamespace }) : t("list.status.no", { ns: apptMgmtOldNamespace })),
            width: { kind: 'flex', weight: 1, min: 160 },
        },
        {
            id: 'status',
            headerRenderFn: () => t("appt_list_col_status", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => (<AppointmentStatusBadge status={appt.status} />),
            width: { kind: 'flex', weight: 1, min: 120 },
        },
        {
            id: 'paymentStatus',
            headerRenderFn: () => t("appt_list_col_payment_status", { ns: apptMgmtOldNamespace }),
            cellRenderFn: (appt) => (appt.paymentStatus && <ApptPaymentStatusBadge status={appt.paymentStatus} />),
            width: { kind: 'flex', weight: 1, min: 140 },
        },
        {
            id: 'actions',
            headerRenderFn: () => t("appt_list_col_actions", { ns: apptMgmtOldNamespace }),
            sticky: "right",
            width: { kind: 'flex', weight: 1, min: 100 },
            cellRenderFn: (appt) => {
                const actions = [
                    {
                        label: t("appt_list_action_view", { ns: apptMgmtOldNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToAppointmentDetails(appt.apptId) }
                    }
                ];
                if (canManagePatientRecords(store.actor)&& appt.status.isConfirmed) {
                    actions.push({
                        label: t("list.actions.upload.reports", { ns: apptMgmtOldNamespace }),
                        icon: UploadCloud,
                        onClick: () => { store.navigateToUploadReport(appt.apptId) }
                    });
                }
                return <ActionCell actions={actions} />;
            },
        }
    ];

    const columns = useMemo<ColumnDef<ApptListItem>[]>(() => {
        if (isDoctor) {
            return [...baseColumns, ...endColumns];
        }
        return [...baseColumns, doctorColumn, ...endColumns];
    }, [isDoctor, t, store]);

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
                        description = t("all_appts_list_no_results_description", { ns: apptMgmtOldNamespace });
                    }
                    else {
                        description = t("all_appts_list_no_data_description", { ns: apptMgmtOldNamespace });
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
