import { AppError } from "@/core/error/app-error";
import { WorkingScheduleTemplateWithWindows } from "@/domain/availability/models/query-working-schedule-templates-models";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { formatDate } from "@/core/utils/date-fmt";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { DoctorAvailabilityContext, useDoctorAvailabilityStore } from "./context";
import { DoctorAvailabilityHeader } from "./header";
import { DoctorAvailabilityStore } from "./store";
import { DoctorAvailabilityUpsertDrawer } from "./upsert-drawer";

export default function DoctorAvailabilityPage() {
    const storeRef = useRef<DoctorAvailabilityStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new DoctorAvailabilityStore();
    }
    return (
        <DoctorAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </DoctorAvailabilityContext.Provider>
    );
}

function PageInner() {
    const store = useDoctorAvailabilityStore();

    useEffect(() => {
        store.loadTemplatesList();
    }, []);

    return (
        <AdminFixedMain>
            <DoctorAvailabilityHeader />
            <AdminDataTableContainer>
                <DoctorAvailabilityTable />
                <DoctorAvailabilityUpsertDrawer />
            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}

function EffectiveDatesCell({ item }: { item: WorkingScheduleTemplateWithWindows }) {
    const template = item.template;
    const primaryText = template.effectiveToDate
        ? `${formatDate(template.effectiveFromDate)} - ${formatDate(template.effectiveToDate)}`
        : `${formatDate(template.effectiveFromDate)} - Ongoing`;

    return (
        <TwoColCell
            primaryText={primaryText}
            secondaryText={template.isActive ? "Active" : "Inactive"}
        />
    );
}

function WindowsCell({ item }: { item: WorkingScheduleTemplateWithWindows }) {
    const windows = item.windows;
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const windowSummaries = windows.map(w => `${dayNames[w.dayOfWeek]}: ${w.startTime.hours}:${w.startTime.minutes.toString().padStart(2, '0')} - ${w.endTime.hours}:${w.endTime.minutes.toString().padStart(2, '0')}`);
    return (
        <div className="text-sm">
            {windowSummaries.length > 0 ? windowSummaries.join(', ') : 'No windows'}
        </div>
    );
}

function DoctorAvailabilityTable() {
    const store = useDoctorAvailabilityStore();
    const columns = useMemo<ColumnDef<WorkingScheduleTemplateWithWindows>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => "Template Name",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => item.template.name,
            width: { kind: "fixed", value: 200, min: 200 },
        },
        {
            id: "effectiveDates",
            headerRenderFn: () => "Effective Dates",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => <EffectiveDatesCell item={item} />,
            width: { kind: "fixed", value: 250, min: 250 },
        },
        {
            id: "slotDuration",
            headerRenderFn: () => "Slot Duration",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => `${item.template.slotDurationMinutes} min`,
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "buffers",
            headerRenderFn: () => "Buffers",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => `${item.template.bufferBeforeMinutes}/${item.template.bufferAfterMinutes} min`,
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "windows",
            headerRenderFn: () => "Working Windows",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => <WindowsCell item={item} />,
            width: { kind: "flex" },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => store.onClickEdit(item.template.id)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => store.onClickDelete(item.template.id),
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
                isInit={() => store.templatesListState.isInit}
                isLoading={() => store.templatesListState.isLoading}
                isError={() => store.templatesListState.isError}
                isLoaded={() => store.templatesListState.isLoaded}
                getError={() => store.templatesListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadTemplatesList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No doctor availability templates found"
                    />
                )}
            />
            <Observer>
                {() => store.templatesListState.isLoaded ? (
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