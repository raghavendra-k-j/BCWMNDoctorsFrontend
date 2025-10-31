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
import { VisitListContext, useVisitListStore } from "./context";
// import { Header } from './header
import { Header } from "../header";
import { VisitListStore, type VisitItem } from "./store";

export default function AppointmentsListPage() {
    const storeRef = useRef<VisitListStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new VisitListStore({
            navigate: navigate,
        });
    }
    return (
        <VisitListContext.Provider value={storeRef.current}>
            <PageInner />
        </VisitListContext.Provider>);
    }

function PageInner() {
    const store = useVisitListStore();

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


// function SampleTable() {

//     const colums: ColumnDef<User>[] = useMemo(() => [
//         {
//             id: "id",
//             headerRenderFn: () => "ID",
//             cellRenderFn: (user) => user.id.toString(),
//             hidden: true,
//         },
//         {
//             id: "name",
//             headerRenderFn: () => "Name",
//             cellRenderFn: (user) => user.name,
//         }
//     ], []);

//     const data: User[] = useMemo(() => [
//         { id: 1, name: "John Doe" },
//         { id: 2, name: "Jane Smith" },
//         { id: 3, name: "Alice Johnson" },
//     ], []);

//     return (<DataTable
//         columns={colums}
//         isInit={() => false}
//         isLoading={() => false}
//         isError={() => false}
//         isLoaded={() => true}
//         getError={() => new Error("Sample error")}
//         getData={() => data}
//         errorRenderFn={(error) => (
//             <DataTableError
//                 message="Error"
//                 description="An error occurred while loading data."
//                 retryOptions={{
//                     onRetry: () => { }
//                 }}
//             />
//         )}
//         emptyRenderFn={() => (
//             <DataTableEmpty
//                 description="No data found"
//             />
//         )}
//     />);
// }



function VisitTable() {
    const store = useVisitListStore();
    const columns = useMemo<ColumnDef<VisitItem>[]>(() => [
        // {
        //     id: "id",
        //     headerRenderFn: () => "ID",
        //     cellRenderFn: (appointment) => appointment.Appointment_id.toString(),
        //     hidden: true,
        // },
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
        // {
        //     id: "status",
        //     headerRenderFn: () => "Status",
        //     cellRenderFn: (appointment) => (
        //         <span
        //             className={`px-2 py-1 rounded-full text-xs font-semibold ${appointment.status === "Completed"
        //                 ? "bg-green-100 text-green-700"
        //                 : appointment.status === "Upcoming"
        //                     ? "bg-blue-100 text-blue-700"
        //                     : appointment.status === "Rescheduled"
        //                         ? "bg-yellow-100 text-yellow-700"
        //                         : appointment.status === "Cancelled"
        //                             ? "bg-red-100 text-red-700"
        //                             : "bg-gray-100 text-gray-700"
        //                 }`}
        //         >
        //             {appointment.status}
        //         </span>
        //     ),
        // },
        // {
        //     id: "actions",
        //     headerRenderFn: () => "Actions",
        //     cellRenderFn: (appointment) => (
        //         <ActionCell
        //             actions={[
        //                 {
        //                     label: "View",
        //                     icon: Eye,
        //                     onClick: () => store.navigateToAppointmentDetail(appointment.Appointment_id)
        //                 },
        //                 {
        //                     label: "Edit",
        //                     icon: Edit,
        //                     onClick: () => console.log("Edit action clicked for appointment:", appointment.Appointment_id)
        //                 },
        //                 {
        //                     label: "Delete",
        //                     icon: Trash2,
        //                     onClick: () => console.log("Delete action clicked for appointment:", appointment.Appointment_id),
        //                     variant: "destructive"
        //                 }
        //             ]}
        //         />
        //     ),
        //     width: { kind: "fixed", value: 80, min: 80 },
        // },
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