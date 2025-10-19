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

function FacilityUnavailabilityTable() {
    const store = useFacilityUnavailabilityStore();
    const columns = useMemo<ColumnDef<FacilityUnavailability>[]>(() => [
        {
            id: "id",
            headerRenderFn: () => "ID",
            cellRenderFn: (item: FacilityUnavailability) => item.id.toString(),
        },
        {
            id: "startDate",
            headerRenderFn: () => "Start Date",
            cellRenderFn: (item: FacilityUnavailability) => (
                <TwoColCell
                    primaryText={formatDate(item.startDate)}
                    secondaryText={!item.isFullDate && item.startTime && item.endTime ? formatTimeRange(item.startTime, item.endTime) : null}
                />
            ),
        },
        {
            id: "endDate",
            headerRenderFn: () => "End Date",
            cellRenderFn: (item: FacilityUnavailability) => (
                <TwoColCell
                    primaryText={formatDate(item.endDate)}
                    secondaryText={!item.isFullDate && item.startTime && item.endTime ? formatTimeRange(item.startTime, item.endTime) : null}
                />
            ),
        },
        {
            id: "reason",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item: FacilityUnavailability) => item.reason,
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