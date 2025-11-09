import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { calculateAge } from "@/domain/common/utils/calender-util";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { AdminPatientsListContext, useAdminPatientsListStore } from "./context";
import { Header } from "./header";
import { AdminPatientsListStore } from "./store";

export default function AdminPatientsListPage() {
    const storeRef = useRef<AdminPatientsListStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new AdminPatientsListStore({
            navigate: navigate,
        });
    }
    return (<AdminPatientsListContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminPatientsListContext.Provider>);
}

function PageInner() {
    const store = useAdminPatientsListStore();

    useEffect(() => {
        store.loadPatientsList();
    }, [store.currentPage, store.searchQuery]);

    return (<AdminFixedMain>
        <Header />
        <AdminDataTableContainer>
            <PatientsTable />
        </AdminDataTableContainer>
    </AdminFixedMain>);
}


function PatientsTable() {
    const store = useAdminPatientsListStore();
    const columns = useMemo<ColumnDef<PatientListItem>[]>(() => [
        {
            id: "id",
            headerRenderFn: () => "ID",
            cellRenderFn: (patient) => patient.id || '-',
        },
        {
            id: "name",
            headerRenderFn: () => "Name",
            cellRenderFn: (patient) => (
                <AdminPatientTableCell
                    id={patient.id}
                    name={patient.fullName}
                    onClick={() => store.navigateToPatientDetail(patient.id)}
                    secondaryText={`@${patient.fullName}`}
                    profileUrl={patient.profileUrl || undefined}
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
            cellRenderFn: (patient) => patient.phone?.formatted || '-',
        },
        {
            id: "dateOfBirth",
            headerRenderFn: () => "Date of Birth",
            cellRenderFn: (patient) => patient.dateOfBirth ? formatDate(patient.dateOfBirth) : '-',
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "age",
            headerRenderFn: () => "Age",
            cellRenderFn: (patient) => patient.dateOfBirth ? calculateAge(patient.dateOfBirth).toString() : '-',
            width: { kind: "fixed", value: 60, min: 60 },
        },
        {
            id: "numberOfVisits",
            headerRenderFn: () => "Visits",
            cellRenderFn: (patient) => patient.numberOfVisits.toString(),
            width: { kind: "fixed", value: 80, min: 80 },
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
                                store.navigateToPatientDetail(patient.id);
                            }
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: (e) => {
                                console.log("Delete action clicked for patient:", patient.id);
                            },
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80, min: 80 },
        },
    ], []);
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
                    store.navigateToPatientDetail(item.id);
                }}
            />
            <Observer>
                {() => store.patientListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.patientsQueryRes.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}