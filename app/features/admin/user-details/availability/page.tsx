import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import type { StaffId } from "@/domain/common/types/staff-id";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { PanelCard, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Badge } from "@/ui/components/badge";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { DoctorAvailabilityContext, useDoctorAvailabilityStore } from "./context";
import { DoctorAvailabilityStore } from "./store";
import { UpsertDoctorAvailabilityView } from "./upsert-view";
import { formatTimeValue12h } from "@/domain/common/utils/time-value-fmt";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";


export type DoctorAvailabilityPageProps = {
    staffId: StaffId;
};

export default function DoctorAvailabilityPage({ staffId }: DoctorAvailabilityPageProps) {
    const storeRef = useRef<DoctorAvailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DoctorAvailabilityStore({ staffId: staffId });
    }
    const store = storeRef.current;
    return (
        <DoctorAvailabilityContext.Provider value={store}>
            <PageInner />

            {/* Upsert Modal */}
            <UpsertModal />

            {/* Delete Model */}
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen) {
                        return null;
                    }
                    const deleteId = store.deletingAvailabilityId;
                    if (deleteId === null) {
                        return null;
                    }
                    return (<DeleteConfirmationDialog
                        open={store.isDeleteConfirmationOpen}
                        onOpenChange={(open) => {
                            if (!open) store.closeDeleteConfirmation();
                        }}
                        title="Confirm Deletion"
                        description="Are you sure you want to delete this availability entry? This action cannot be undone."
                        onConfirm={() => store.deleteAvailability(deleteId)}
                    />);
                }}
            </Observer>
        </DoctorAvailabilityContext.Provider>
    );
}

function PageInner() {
    const store = useDoctorAvailabilityStore();

    useEffect(() => {
        if (store.availabilityListState.isInit) {
            store.loadAvailabilityList();
        }
    }, [store]);

    return (<AdminScrollableContainer className="p-6">
        <PanelCard>
            <PanelHeader className="px-4 py-2 justify-between flex-row items-center gap-4">
                <PanelTitle>Availability</PanelTitle>
                <div className="flex flex-row items-center gap-2 flex-1 justify-end">
                    <CreateButton onClick={() => store.openUpsertDrawer()} text="Add Availability" />
                </div>
            </PanelHeader>
            <DoctorAvailabilityTable />
        </PanelCard>
    </AdminScrollableContainer>);
}

function DoctorAvailabilityTable() {
    const store = useDoctorAvailabilityStore();
    const columns = useMemo<ColumnDef<DoctorAvailability>[]>(() => [
        {
            id: "days",
            headerRenderFn: () => "Days",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="flex flex-wrap gap-1 text-left">
                    {item.daysOfWeek.map((day) => (
                        <Badge key={day.value} variant="secondary" className="text-xs">
                            {day.shortLabel}
                        </Badge>
                    ))}
                </div>
            ),
            width: { kind: "fixed", value: 200, min: 180 },
        },
        {
            id: "startTime",
            headerRenderFn: () => "Start Time",
            cellRenderFn: (item: DoctorAvailability) => {
                return <div className="text-center">{formatTimeValue12h(item.startTime)}</div>;
            },
            width: { kind: "fixed", value: 100, min: 90 },
        },
        {
            id: "endTime",
            headerRenderFn: () => "End Time",
            cellRenderFn: (item: DoctorAvailability) => {
                return <div className="text-center">{formatTimeValue12h(item.endTime)}</div>;
            },
            width: { kind: "fixed", value: 100, min: 90 },
        },
        {
            id: "slotDuration",
            headerRenderFn: () => "Slot Duration",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="text-center text-sm">{item.slotDuration} min</div>
            ),
            width: { kind: "fixed", value: 120, min: 100 },
        },
        {
            id: "breaks",
            headerRenderFn: () => "Breaks",
            cellRenderFn: (item: DoctorAvailability) => {
                return (
                    <div className="text-center">
                        <TwoColCell
                            primaryText={item.breakSlots.length > 0 ? `${item.breakSlots.length} breaks` : "No breaks"}
                        />
                    </div>
                );
            },
            width: { kind: "fixed", value: 120, min: 100 },
        },
        {
            id: "effectiveFrom",
            headerRenderFn: () => "Effective From",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="text-center font-medium text-sm">{formatDate(item.effectiveFrom)}</div>
            ),
            width: { kind: "fixed", value: 150, min: 110 },
        },
        {
            id: "effectiveTo",
            headerRenderFn: () => "Effective To",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="text-center font-medium text-sm">{formatDate(item.effectiveTo)}</div>
            ),
            width: { kind: "fixed", value: 150, min: 110 },
        },
        {
            id: "recurring",
            headerRenderFn: () => "Recurring",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="text-center flex items-center justify-center">
                    {item.isRecurring ? "Yes" : "No"}
                </div>
            ),
            width: { kind: "fixed", value: 100, min: 80 },
        },
        // {
        //     id: "actions",
        //     headerRenderFn: () => "Actions",
        //     cellRenderFn: (item: DoctorAvailability) => (
        //         <div className="text-center">
        //             <ActionCell
        //                 actions={[
        //                     {
        //                         label: "Edit",
        //                         icon: Edit,
        //                         onClick: () => store.openUpsertDrawer(item.id)
        //                     },
        //                     {
        //                         label: "Delete",
        //                         icon: Trash2,
        //                         onClick: () => store.openDeleteConfirmation(item.id),
        //                         variant: "destructive"
        //                     }
        //                 ]}
        //             />
        //         </div>
        //     ),
        //     width: { kind: "fixed", value: 80, min: 80 },
        // },
    ], [store]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.availabilityListState.isInit}
                isLoading={() => store.availabilityListState.isLoading}
                isError={() => store.availabilityListState.isError}
                isLoaded={() => store.availabilityListState.isLoaded}
                getError={() => store.availabilityListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadAvailabilityList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No availability records found."
                    />
                )}
            />
            <Observer>
                {() => store.availabilityListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.pagination.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}

function UpsertModal() {
    const store = useDoctorAvailabilityStore();
    return (
        <Observer>
            {() => {
                if (!store.isUpsertDrawerOpen) {
                    return null;
                }
                return (
                    <Drawer
                        direction="right"
                        open={store.isUpsertDrawerOpen}
                        onOpenChange={(isOpen) => {
                            if (!isOpen) {
                                store.closeUpsertDrawer();
                            }
                        }}
                    >
                        <DrawerContent className="max-w-lg">
                            <UpsertDoctorAvailabilityView
                                staffId={store.staffId}
                                id={store.upsertAvailabilityId}
                                onClose={() => store.closeUpsertDrawer()}
                                onSave={(id: number) => {
                                    store.closeUpsertDrawer();
                                    store.loadAvailabilityList();
                                }}
                            />
                        </DrawerContent>
                    </Drawer>
                );
            }}
        </Observer>
    );
}