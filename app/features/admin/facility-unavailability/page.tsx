import { AppError } from "@/core/error/app-error";
import type { FacilityUnavailability } from "@/domain/availability/models/facility-unavailability";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { formatDate, formatTimeRange } from "@/core/utils/date-fmt";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { FacilityUnavailabilityContext, useFacilityUnavailabilityStore } from "./context";
import { FacilityUnavailabilityHeader } from "./header";
import { FacilityUnavailabilityStore } from "./store";
import { FacilityUnavailabilityUpsertDrawer } from "./upsert-drawer";
import { isSameLocalDay } from "@/ui/utils/date-compare";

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
            <FacilityUnavailabilityHeader />
            <AdminDataTableContainer>
                <FacilityUnavailabilityTable />
                <FacilityUnavailabilityUpsertDrawer />
            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}

function DateCell({ item }: { item: FacilityUnavailability }) {
    const isSameDay = isSameLocalDay(item.startDate, item.endDate);
    const primaryText = isSameDay
        ? formatDate(item.startDate)
        : `${formatDate(item.startDate)} - ${formatDate(item.endDate)}`;

    let secondaryText = null;
    if (item.isFullDate) {
        secondaryText = isSameDay ? "Full day" : "Full days";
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
            headerRenderFn: () => "Unavailability date(s)",
            cellRenderFn: (item: FacilityUnavailability) => <DateCell item={item} />,
            width: { kind: "fixed", value: 250, min: 250 },
        },
        {
            id: "reason",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item: FacilityUnavailability) => item.reason,
            width: { kind: "fixed", value: 250, min: 250 },
        },
        {
            id: "notes",
            headerRenderFn: () => "Notes",
            cellRenderFn: (item: FacilityUnavailability) => item.notes || '-',
            width: { kind: "flex" },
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
                        description="No facility unavailability found"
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