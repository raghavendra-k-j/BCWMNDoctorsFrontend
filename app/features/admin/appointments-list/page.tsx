import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { AppointmentListItem } from "@/domain/appointment/models/appointment-list-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AppointmentPaymentStatusBadge } from "@/features/shared/components/badges/appointment-payment-status-badge";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { AppointmentsListContext, useAppointmentsListStore } from "./context";
import { Header } from "./header";
import { AppointmentsListStore } from "./store";
import { AdminUserTableCell } from "@/features/shared/components/table-cells/user-cell";

export default function AppointmentsListPage() {
    const storeRef = useRef<AppointmentsListStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new AppointmentsListStore({
            navigate: navigate,
        });
    }
    return (<AppointmentsListContext.Provider value={storeRef.current}>
        <PageInner />
    </AppointmentsListContext.Provider>);
}

function PageInner() {
    const store = useAppointmentsListStore();

    useEffect(() => {
        store.loadAppointments();
    }, [store.paymentStatus, store.status, store.currentPage, store.searchQuery]);

    return (<AdminFixedMain>
        <Header />
        <AdminDataTableContainer>
            <AppointmentsTable />
        </AdminDataTableContainer>
    </AdminFixedMain>);
}


function AppointmentsTable() {
    const store = useAppointmentsListStore();
    const columns = useMemo<ColumnDef<AppointmentListItem>[]>(() => [
        {
            id: "code",
            headerRenderFn: () => "Code",
            cellRenderFn: (appointment) => appointment.code,
        },
        {
            id: "patient",
            headerRenderFn: () => "Patient",
            cellRenderFn: (appointment) => (
                <AdminUserTableCell
                    id={appointment.patient.id}
                    name={appointment.patient.name}
                    profileUrl={appointment.patient.photoUrl}
                />
            )
        },
        {
            id: "doctor",
            headerRenderFn: () => "Doctor",
            cellRenderFn: (appointment) => (
                <div className="font-medium">
                    {appointment.doctor.fullName}
                </div>
            ),
        },
        {
            id: "appointmentDate",
            headerRenderFn: () => "Date & Time",
            cellRenderFn: (appointment) => (
                <TwoColCell
                    primaryText={formatDate(appointment.appointmentSlot.date)}
                    secondaryText={`${appointment.appointmentSlot.slot.startTime.hours}:${appointment.appointmentSlot.slot.startTime.minutes.toString().padStart(2, '0')} - ${appointment.appointmentSlot.slot.endTime.hours}:${appointment.appointmentSlot.slot.endTime.minutes.toString().padStart(2, '0')}`}
                />
            ),
            width: { kind: "fixed", value: 140, min: 140 },
        },
        {
            id: "paymentStatus",
            headerRenderFn: () => "Payment",
            cellRenderFn: (appointment) => (<AppointmentPaymentStatusBadge status={appointment.paymentStatus} />),
            width: { kind: "fixed", value: 100, min: 100 },
        },
        {
            id: "status",
            headerRenderFn: () => "Status",
            cellRenderFn: (appointment) => (<AppointmentStatusBadge status={appointment.status} />),
            width: { kind: "fixed", value: 100, min: 100 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => "Created",
            cellRenderFn: (appointment) => formatDate(appointment.createdAt),
            width: { kind: "fixed", value: 110, min: 110 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (appointment) => (
                <ActionCell
                    actions={[
                        {
                            label: "View",
                            icon: Edit,
                            onClick: (e) => {
                                store.navigateToAppointmentDetail(appointment.id);
                            }
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: (e) => {
                                console.log("Delete action clicked for appointment:", appointment.id);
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
                isInit={() => store.appointmentsState.isInit}
                isLoading={() => store.appointmentsState.isLoading}
                isError={() => store.appointmentsState.isError}
                isLoaded={() => store.appointmentsState.isLoaded}
                getError={() => store.appointmentsState.error as any}
                getData={() => store.appointmentsList}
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
                onRowClick={(item) => {
                    store.navigateToAppointmentDetail(item.id);
                }}
            />
            <Observer>
                {() => store.appointmentsState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.appointmentsQueryRes.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}