import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { DoctorAvailability } from "@/domain/availability/models/doctor-availability";
import type { UserId } from "@/domain/common/types/user-id";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { PanelCard, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { SearchInput } from "@/ui/components/search-input";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2, Check, X } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useMemo } from "react";
import { DoctorAvailabilityContext, useDoctorAvailabilityStore } from "./context";
import { DoctorAvailabilityStore } from "./store";
import { UpsertDoctorAvailabilityView } from "./upsert-view";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

export type DoctorAvailabilityPageProps = {
    userId: UserId;
};

export default function DoctorAvailabilityPage({ userId }: DoctorAvailabilityPageProps) {
    const storeRef = useRef<DoctorAvailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DoctorAvailabilityStore({ userId: userId });
    }
    const store = storeRef.current;
    return (
        <DoctorAvailabilityContext.Provider value={store}>
            <PageInner />
            <DoctorAvailabilityUpsertDrawer userId={store.userId} />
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
                        description="Are you sure you want to delete this doctor availability? This action cannot be undone."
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
        store.loadAvailabilityList();
    }, [store]);

    return (<AdminFixedContainer className="px-6">
        <PanelCard className="flex flex-col flex-1 h-full overflow-y-hidden">
            <PanelHeader className="px-4 py-2 justify-between flex-row items-center gap-4">
                <PanelTitle>Availability</PanelTitle>
                <div className="flex flex-row items-center gap-2 flex-1 justify-end">
                    <Observer>
                        {() => (
                            <SearchInput
                                className="flex-1 max-w-md"
                                value={store.searchQuery}
                                placeholder="Search availability"
                                onTextChanged={(text) => store.changeSearchQuery(text)}
                            />
                        )}
                    </Observer>
                    <CreateButton onClick={() => store.openUpsertDrawer()} text="Add Availability" />
                </div>
            </PanelHeader>
            <DoctorAvailabilityTable />
        </PanelCard>
    </AdminFixedContainer>);
}

function DoctorAvailabilityTable() {
    const store = useDoctorAvailabilityStore();
    const columns = useMemo<ColumnDef<DoctorAvailability>[]>(() => [
        {
            id: "daysOfWeek",
            headerRenderFn: () => "Days of Week",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="flex flex-wrap gap-1">
                    {item.daysOfWeek.map((day) => (
                        <Badge key={day.value} variant="secondary" className="text-xs">
                            {day.label}
                        </Badge>
                    ))}
                </div>
            ),
            width: { kind: "fixed", value: 200, min: 180 },
        },
        {
            id: "time",
            headerRenderFn: () => "Time",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="font-medium text-sm">
                    {`${String(item.startTime.hours).padStart(2, '0')}:${String(item.startTime.minutes).padStart(2, '0')}`}
                    {' - '}
                    {`${String(item.endTime.hours).padStart(2, '0')}:${String(item.endTime.minutes).padStart(2, '0')}`}
                </div>
            ),
            width: { kind: "fixed", value: 140, min: 120 },
        },
        {
            id: "slotDuration",
            headerRenderFn: () => "Slot Duration",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="text-sm">{item.slotDuration} min</div>
            ),
            width: { kind: "fixed", value: 120, min: 100 },
        },
        {
            id: "effectiveDates",
            headerRenderFn: () => "Effective Dates",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="flex flex-col text-sm">
                    <span className="font-medium">{formatDate(item.effectiveFrom)}</span>
                    <span className="text-secondary text-xs">to {formatDate(item.effectiveTo)}</span>
                </div>
            ),
            width: { kind: "fixed", value: 160, min: 140 },
        },
        {
            id: "isRecurring",
            headerRenderFn: () => "Recurring",
            cellRenderFn: (item: DoctorAvailability) => (
                <div className="flex items-center justify-center">
                    {item.isRecurring ? (
                        <Check className="h-4 w-4 text-success" />
                    ) : (
                        <X className="h-4 w-4 text-secondary" />
                    )}
                </div>
            ),
            width: { kind: "fixed", value: 100, min: 80 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item: DoctorAvailability) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => store.onClickEdit(item.id)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => store.onClickDelete(item.id),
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
                        totalItems={store.res.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}

function DoctorAvailabilityUpsertDrawer({ userId }: { userId: number }) {
    const store = useDoctorAvailabilityStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUpsertDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDrawer();
                        }
                    }}
                >
                    <DrawerContent className="!max-w-lg">
                        <UpsertDoctorAvailabilityView
                            userId={userId}
                            id={store.availabilityId}
                            onClose={() => store.closeUpsertDrawer()}
                            onSave={(id: number) => {
                                store.closeUpsertDrawer();
                                store.loadAvailabilityList();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}
