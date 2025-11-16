import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { usePatientListPageStore } from "./store";

export function PatientTableView() {
    const store = usePatientListPageStore();

    const columns = useMemo<ColumnDef<PatientListItem>[]>(() => [
        {
            id: "id",
            headerRenderFn: () => "ID",
            cellRenderFn: (patient) => patient.patientId || '-',
        },
        {
            id: "name",
            headerRenderFn: () => "Name",
            cellRenderFn: (patient) => (
                <AdminPatientTableCell
                    patientId={patient.patientId}
                    name={patient.name}
                    onClick={() => store.navigateToPatientDetails(patient.patientId)}
                    secondaryText={`Hospital No: ${patient.hospitalNo}`}
                    profileUrl={patient.profilePictureUrl || undefined}
                />
            ),
            width: { kind: "flex", min: 240 },
        },
        {
            id: "email",
            headerRenderFn: () => "Email",
            cellRenderFn: (patient) => patient.email || '-',
        },
        {
            id: "phone",
            headerRenderFn: () => "Phone",
            cellRenderFn: (patient) => patient.phone || '-',
        },
        {
            id: "dateOfBirth",
            headerRenderFn: () => "Date of Birth",
            cellRenderFn: (patient) => patient.dob ? formatDate(patient.dob) : '-',
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "age",
            headerRenderFn: () => "Age",
            cellRenderFn: (patient) => patient.age.toString(),
            width: { kind: "fixed", value: 60, min: 60 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => "Created Date",
            cellRenderFn: (patient) => formatDate(patient.createdAt),
            width: { kind: "fixed", value: 130, min: 130 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (patient) => (
                <ActionCell
                    actions={[
                        {
                            label: "View",
                            icon: Edit,
                            onClick: (e) => {
                                store.navigateToPatientDetails(patient.patientId);
                            }
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: (e) => {
                                console.log("Delete action clicked for patient:", patient.patientId);
                            },
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80, min: 80 },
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
                        description="No patients found"
                    />
                )}
                onRowClick={(item) => {
                    store.navigateToPatientDetails(item.patientId);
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