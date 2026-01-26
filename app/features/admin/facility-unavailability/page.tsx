import { AppError } from "@/core/error/app-error";
import { formatDate, formatTimeRange } from "@/core/utils/date-fmt";
//import { formatDateRange, formatTimeRange } from "@/core/utils/date-fmt";
import type { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { CalendarAvatar } from "@/ui/components/calendar-avatar";
import { isSameLocalDay } from "@/ui/utils/date-compare";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { FacilityUnavailabilityContext, useFacilityUnavailabilityStore } from "./context";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { CalendarOff } from "lucide-react";
import { FacilityUnavailabilityStore } from "./store";
import { FacilityUnavailabilityUpsertDrawer } from "./upsert-drawer";

export default function FacilityUnavailabilityPage() {
    const storeRef = useRef<FacilityUnavailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new FacilityUnavailabilityStore();
    }
    return (
        <FacilityUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </FacilityUnavailabilityContext.Provider>
    );
}

function PageInner() {
    const store = useFacilityUnavailabilityStore();

    useEffect(() => {
        store.loadUnavailabilityList();
    }, []);

    return (
        <AdminFixedMain>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Offline Hours"
                        icon={CalendarOff}
                    />
                </AdminTitleGroup>
                <div className="flex items-center gap-3">
                    <SearchInput
                        className="flex-1 min-w-80"
                        placeholder="Search by reason"
                        onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <CreateButton
                        onClick={() => store.openUpsertDrawer()}
                        text="Add Offline Hours"
                    />
                </div>
            </AdminPageHeaderBar>
            <AdminDataTableContainer>
                <FacilityUnavailabilityTable />
                <FacilityUnavailabilityUpsertDrawer />
            </AdminDataTableContainer>
            <Observer>
                {() => {
                    if (!store.isDeleteConfirmationOpen) {
                        return null;
                    }
                    const deleteTransId = store.deletingTransId;
                    if (deleteTransId === null) {
                        return null;
                    }
                    return (<DeleteConfirmationDialog
                        open={store.isDeleteConfirmationOpen}
                        onOpenChange={(open) => {
                            if (!open) store.closeDeleteConfirmation();
                        }}
                        title="Confirm Deletion"
                        description="Are you sure you want to delete this offline hours entry? This action cannot be undone."
                        onConfirm={() => store.deleteUnavailability(deleteTransId)}
                    />);
                }}
            </Observer>
        </AdminFixedMain>
    );
}

function DateCell({ item }: { item: FacilityUnavailability }) {
    //const primaryText = formatDateRange(item.startDate, item.endDate);
    const isSameDay = isSameLocalDay(item.startDate, item.endDate);
    const primaryText = isSameDay ? formatDate(item.startDate) : `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`;

    let secondaryText = null;
    if (item.isFullDate) {
        //const isSameDay = isSameLocalDay(item.startDate, item.endDate);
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

function FacilityUnavailabilityTable() {
    const store = useFacilityUnavailabilityStore();
    const columns = useMemo<ColumnDef<FacilityUnavailability>[]>(() => [
        {
            id: "unavailabilityDates",
            headerRenderFn: () => "Offline Period",
            cellRenderFn: (item: FacilityUnavailability) => (
                <div className="flex flex-row gap-4 items-center">
                    <CalendarAvatar
                        textSizeClass="text-sm"
                        date={item.startDate}
                        monthClassName="text-[10px]"
                    />
                    <DateCell item={item} />
                </div>
            ),
            width: { kind: "fixed", value: 350, min: 300 },
        },
        {
            id: "reason",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item: FacilityUnavailability) => item.reason,
            width: { kind: "flex", value: 1, min: 250 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item: FacilityUnavailability) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => store.onClickEdit(item.transId)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => store.onClickDelete(item.transId),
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
                        description="No offline hours scheduled"
                    />
                )}
            />
            <Observer>
                {() => store.unavailabilityListState.isLoaded ? (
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