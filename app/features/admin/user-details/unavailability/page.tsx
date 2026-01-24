import { AppError } from "@/core/error/app-error";
import { formatDate, formatDateRange, formatTimeRange } from "@/core/utils/date-fmt";
import type { DoctorUnavailabilityNew } from "@/domain/availability/models/doctor-unavailability-new";
import type { StaffId } from "@/domain/common/types/staff-id";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { PanelCard, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { SearchInput } from "@/ui/components/search-input";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { DoctorUnavailabilityContext, useDoctorUnavailabilityStore } from "./context";
import { DoctorUnavailabilityStore } from "./store";
import { UpsertDoctorUnavailabilityView } from "./upsert-view";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

export type DoctorUnavailabilityPageProps = {
    staffId: StaffId;
};

export default function DoctorUnavailabilityPage({ staffId }: DoctorUnavailabilityPageProps) {
    const storeRef = useRef<DoctorUnavailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DoctorUnavailabilityStore({ staffId: staffId });
    }
    const store = storeRef.current;
    return (
        <DoctorUnavailabilityContext.Provider value={store}>
            <PageInner />
            <DoctorUnavailabilityUpsertDrawer staffId={store.staffId} />
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen) {
                        return null;
                    }
                    const deleteId = store.deletingUnavailabilityId;
                    if (deleteId === null) {
                        return null;
                    }
                    return (<DeleteConfirmationDialog
                        open={store.isDeleteConfirmationOpen}
                        onOpenChange={(open) => {
                            if (!open) store.closeDeleteConfirmation();
                        }}
                        title="Confirm Deletion"
                        description="Are you sure you want to delete this unavailability entry? This action cannot be undone."
                        onConfirm={() => store.deleteUnavailability(deleteId)}
                    />);
                }}
            </Observer>
        </DoctorUnavailabilityContext.Provider>
    );
}

function PageInner() {
    const store = useDoctorUnavailabilityStore();

    useEffect(() => {
        store.loadUnavailabilityList();
    }, [store]);

    return (<AdminScrollableContainer className="p-6">
        <PanelCard>
            <PanelHeader className="px-4 py-2 justify-between flex-row items-center gap-4">
                <PanelTitle>Unavailability</PanelTitle>
                <div className="flex flex-row items-center gap-2 flex-1 justify-end">
                    <Observer>
                        {() => (
                            <SearchInput
                                className="flex-1 max-w-md"
                                value={store.searchQuery}
                                placeholder="Search unavailability by reason"
                                onTextChanged={(text) => store.changeSearchQuery(text)}
                            />
                        )}
                    </Observer>
                    <CreateButton onClick={() => store.openUpsertDrawer()} text="Add Unavailability" />
                </div>
            </PanelHeader>
            <DoctorUnavailabilityTable />
        </PanelCard>
    </AdminScrollableContainer>);
}

function DateCell({ item }: { item: DoctorUnavailabilityNew }) {
    const isSameDay = isSameLocalDay(item.startDate, item.endDate);
    const primaryText = isSameDay ? formatDate(item.startDate) : `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`;

    let secondaryText = null;
    if (item.isFullDate) {
        secondaryText = isSameDay ? "Full day" : "All days";
    } else if (item.startTime && item.endTime) {
        secondaryText = formatTimeRange(item.startTime, item.endTime);
    }
    return (
        <TwoColCell
            primaryText={primaryText}
            secondaryText={secondaryText}
        />
    );
}

function DoctorUnavailabilityTable() {
    const store = useDoctorUnavailabilityStore();
    const columns = useMemo<ColumnDef<DoctorUnavailabilityNew>[]>(() => [
        {
            id: "unavailabilityDates",
            headerRenderFn: () => "Unavailability Period",
            cellRenderFn: (item: DoctorUnavailabilityNew) => (
                <div className="flex flex-row gap-4 items-center">
                    <CalendarAvatar
                        textSizeClass="text-sm"
                        date={item.startDate}
                        monthClassName="text-[10px]"
                    />
                    <DateCell item={item} />
                </div>
            ),
            width: { kind: "fixed", value: 260, min: 260 },
        },
        {
            id: "reason",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item: DoctorUnavailabilityNew) => item.reason,
            width: { kind: "flex", value: 1, min: 250 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item: DoctorUnavailabilityNew) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => store.onClickEdit(item.batchId)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => store.onClickDelete(item.doctorId, item.batchId),
                            variant: "destructive"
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
                isInit={() => store.unavailabilityListState.isInit}
                isLoading={() => store.unavailabilityListState.isLoading}
                isError={() => store.unavailabilityListState.isError}
                isLoaded={() => store.unavailabilityListState.isLoaded}
                getError={() => store.unavailabilityListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadUnavailabilityList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No unavailability logged for this doctor."
                    />
                )}
            />
            <Observer>
                {() => store.unavailabilityListState.isLoaded ? (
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


function DoctorUnavailabilityUpsertDrawer({ staffId }: { staffId: string }) {
    const store = useDoctorUnavailabilityStore();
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
                    <DrawerContent className="max-w-lg!">
                        {store.isUpsertDrawerOpen && (
                            <UpsertDoctorUnavailabilityView
                                staffId={staffId}
                                id={store.unavailabilityBatchId}
                                onClose={() => store.closeUpsertDrawer()}
                                onSave={(id: number) => {
                                    store.closeUpsertDrawer();
                                    store.loadUnavailabilityList();
                                }}
                            />
                        )}
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}