import { AppError } from "@/core/error/app-error";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Edit, Eye, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { PatientProfileContext, usePatientProfileStore } from "./context";
import { Header } from './header'
import { PatientProfileListStore, type PatientProfileItem } from './store';
// import { PatientProfileStore, type  PatientProfileItem} from './store'

export default function AppointmentsListPage() {
    const storeRef = useRef<PatientProfileListStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new PatientProfileListStore({ navigate });
    }

    return (
        <PatientProfileContext.Provider value={storeRef.current}>
            <PageInner />
        </PatientProfileContext.Provider>);
    }

function PageInner() {
    const store = usePatientProfileStore();

    useEffect(() => {
        store.loadAppointments();
    }, [store.currentPage, store.pageSize, store.searchQuery]);

    return (<AdminFixedMain>
        <Header />
        <AdminDataTableContainer>
            <VisitTable />
            {/* <SampleTable /> */}
        </AdminDataTableContainer>
    </AdminFixedMain>);
}

type User = {
    id: number;
    name: string;
}



function VisitTable() {
    const store = usePatientProfileStore();
    const columns = useMemo<ColumnDef<PatientProfileItem>[]>(() => [
        {
            id: "visit_date",
            headerRenderFn: () => "Visit date",
            cellRenderFn: (appointment) => appointment.visit_date,
        },
        {
            id: "wight",
            headerRenderFn: () => "Weigth",
            cellRenderFn: (appointment) => appointment.weight,
        },
        {
            id: "bp",
            headerRenderFn: () => "BP(MMHG)",
            cellRenderFn: (appointment) => appointment.bp,
        },
        {
            id: "pulse",
            headerRenderFn: () => "Pulse(BPM)",
            cellRenderFn: (appointment) => appointment.pulse,
        },
        {
            id: "complaints",
            headerRenderFn: () => "Complaints",
            cellRenderFn: (appointment) => appointment.complaints,
        },
        {
            id: "risks",
            headerRenderFn: () => "Risks",
            cellRenderFn: (appointment) => appointment.risks,
        },
        {
            id: "followup",
            headerRenderFn: () => "Follow Up",
            cellRenderFn: (appointment) => appointment.followup,
        },
    ], []);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.appointmentsState.isInit}
                isLoading={() => store.appointmentsState.isLoading}
                isError={() => store.appointmentsState.isError}
                isLoaded={() => store.appointmentsState.isLoaded}
                getError={() => store.appointmentsState.error as any}
                getData={() => store.paginatedAppointments}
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
                    <DataTableEmpty
                        description="No appointments found"
                    />
                )}
            />
            <Observer>
                {() => store.appointmentsState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}