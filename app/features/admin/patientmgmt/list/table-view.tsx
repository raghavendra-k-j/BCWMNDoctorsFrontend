import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { commonNamespace, patientManagementNamespace } from '@/i18n/namespaces';
import { Eye, PowerOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { usePatientListStore } from "./store";
import { serverFileUrlSafe } from "@/infra/api/server-file";

export function PatientTableView() {
    const store = usePatientListStore();
    const t = store.t;

    const columns = useMemo<ColumnDef<PatientListItem>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => t('patients_list_column_name', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => (
                <AdminPatientTableCell
                    patientId={patient.patientId}
                    name={patient.name}
                    secondaryText={undefined}
                    profileUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                />
            ),
            width: { kind: "flex", min: 240, weight: 2 },
            sticky: 'left',
        },
        {
            id: "hospitalNo",
            headerRenderFn: () => t('patients_list_column_hospital_no', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => patient.hospitalNo,
            width: { kind: 'flex', min: 160 },
        },
        {
            id: "phone",
            headerRenderFn: () => t('patients_list_column_phone', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => patient.phone,
            width: { kind: 'flex', min: 140 },
        },
        {
            id: "age",
            headerRenderFn: () => t('patients_list_column_age', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => patient.age,
            width: { kind: "flex", min: 100 },
        },
        {
            id: "risks",
            headerRenderFn: () => t('patients_list_column_risks', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => patient.hasRisks ? "Y" : "N",
            width: { kind: "flex", min: 100 },
        },
        {
            id: "status",
            headerRenderFn: () => t('patients_list_column_status', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => (<ActiveStatusBadge isActive={patient.isActive} />),
            width: { kind: 'flex', min: 100 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => t('patients_list_column_created_date', { ns: patientManagementNamespace }),
            cellRenderFn: (patient) => formatDate(patient.createdAt),
            width: { kind: "flex", min: 130 },
        },
        {
            id: "actions",
            headerRenderFn: () => t('actions', { ns: commonNamespace }),
            sticky: 'right',
            cellRenderFn: (patient) => (
                <ActionCell
                    actions={[
                        {
                            label: t('action_view', { ns: commonNamespace }),
                            icon: Eye,
                            onClick: (e) => {
                                store.navigateToPatientDetails(patient.patientId);
                            }
                        },
                        {
                            label: t('action_deactivate', { ns: commonNamespace }),
                            icon: PowerOff,
                            onClick: () => { store.setDeactivateModalOpen(patient); },
                            variant: "destructive",
                        }
                    ]}
                />
            ),
            width: { kind: "flex", min: 120 },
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
                        description={t('patients_list_no_patients_found', { ns: patientManagementNamespace })}
                    />
                )}
                onRowClick={(item) => { store.navigateToPatientDetails(item.patientId); }}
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