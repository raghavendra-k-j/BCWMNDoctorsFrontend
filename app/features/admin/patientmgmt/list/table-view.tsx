import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { Edit, PowerOff, Eye } from "lucide-react";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { usePatientListStore } from "./store";
import { useTranslation } from 'react-i18next';
import { patientMgmtNamespace, commonNamespace } from '@/i18n/namespaces';

export function PatientTableView() {
    const store = usePatientListStore();
    const { t } = useTranslation([patientMgmtNamespace, commonNamespace]);

    const columns = useMemo<ColumnDef<PatientListItem>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => t('patients_list_column_name', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => (
                <AdminPatientTableCell
                    patientId={patient.patientId}
                    name={patient.name}
                    onClick={() => store.navigateToPatientDetails(Number(patient.patientId))}
                    secondaryText={undefined}
                    profileUrl={patient.profilePictureUrl || undefined}
                />
            ),
            width: { kind: "flex", min: 240 },
            sticky: 'left',
        },
        {
            id: "hospitalNo",
            headerRenderFn: () => t('patients_list_column_hospital_no', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => patient.hospitalNo || '-',
            width: { kind: 'fixed', value: 140, min: 140 },
        },
        {
            id: "phone",
            headerRenderFn: () => t('patients_list_column_phone', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => patient.phone || '-',
            width: { kind: 'flex', min: 140 },
        },
        {
            id: "email",
            headerRenderFn: () => t('patients_list_column_email', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => patient.email || '-',
            width: { kind: 'flex', min: 200 },
        },
        {
            id: "dateOfBirth",
            headerRenderFn: () => t('patients_list_column_dob', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => patient.dob ? formatDate(patient.dob) : '-',
            width: { kind: "fixed", value: 120, min: 120 },
            sticky: 'right',
        },
        {
            id: "age",
            headerRenderFn: () => t('patients_list_column_age', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => patient.age.toString(),
            width: { kind: "fixed", value: 60, min: 60 },
        },
        {
            id: "status",
            headerRenderFn: () => t('patients_list_column_status', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => (<ActiveStatusBadge isActive={patient.isActive} />),
            width: { kind: 'fixed', value: 120, min: 100 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => t('patients_list_column_created_date', { ns: patientMgmtNamespace }),
            cellRenderFn: (patient) => formatDate(patient.createdAt),
            width: { kind: "fixed", value: 130, min: 130 },
        },
            {
            id: "actions",
            headerRenderFn: () => t('actions', { ns: commonNamespace }),
            cellRenderFn: (patient) => (
                <ActionCell
                    actions={[
                        {
                            label: t('action_view', { ns: commonNamespace }),
                            icon: Eye,
                            onClick: (e) => {
                                store.navigateToPatientDetails(Number(patient.patientId));
                            }
                        },
                        {
                            label: t('action_deactivate', { ns: commonNamespace }),
                            icon: PowerOff,
                            onClick: (e) => {
                                store.setDeactivateModalOpen(true, patient);
                            },
                            variant: "destructive",
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 120, min: 120 },
        },
    ], [store]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.patientListState.isInit}
                isLoading={() => store.patientListState.isLoading}
                isError={() => store.patientListState.isError}
                isLoaded={() => store.patientListState.isLoaded}
                getError={() => store.patientListState.error as any}
                getData={() => store.patientsList}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadPatientsList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description={t('patients_list_no_patients_found', { ns: patientMgmtNamespace })}
                    />
                )}
                onRowClick={(item) => {
                    store.navigateToPatientDetails(Number(item.patientId));
                }}
            />
            <Observer>
                {() => store.patientListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.patientsQueryRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}