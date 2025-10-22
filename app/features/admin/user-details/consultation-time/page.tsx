import { AppError } from "@/core/error/app-error";
import type { WorkingScheduleTemplateWithWindows } from "@/domain/availability/models/query-working-schedule-templates-models";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { formatDate } from "@/core/utils/date-fmt";
import { Edit, Trash2, Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { ConsultationTimeContext, useConsultationTimeStore } from "./context";
import { ConsultationTimeHeader } from "./header";
import { ConsultationTimeStore } from "./store";
import { ConsultationTimeUpsertDrawer } from "./upsert-drawer";
import type { UserId } from "@/domain/common/types/user-id";

export default function ConsultationTimePage() {
    const { userId } = useParams<{ userId: string }>();
    const storeRef = useRef<ConsultationTimeStore | null>(null);

    if (!storeRef.current && userId) {
        storeRef.current = new ConsultationTimeStore({
            userId: Number(userId) as UserId
        });
    }

    return (
        <ConsultationTimeContext.Provider value={storeRef.current!}>
            <PageInner />
        </ConsultationTimeContext.Provider>
    );
}

function PageInner() {
    const store = useConsultationTimeStore();

    useEffect(() => {
        store.loadScheduleList();
    }, []);

    return (
        <div className="flex flex-col h-full">
            <ConsultationTimeHeader />
            <AdminScrollableContainer>
                <div className="p-6">
                    <ConsultationTimeTable />
                    <ConsultationTimeUpsertDrawer />
                </div>
            </AdminScrollableContainer>
        </div>
    );
}

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function DateRangeCell({ item }: { item: WorkingScheduleTemplateWithWindows }) {
    const fromDate = formatDate(item.template.effectiveFromDate);
    const toDate = item.template.effectiveToDate
        ? formatDate(item.template.effectiveToDate)
        : "Indefinite";

    const primaryText = item.template.effectiveToDate
        ? `${fromDate} - ${toDate}`
        : `From ${fromDate}`;

    const status = item.template.isActive ? "Active" : "Inactive";
    const statusClass = item.template.isActive ? "text-success" : "text-secondary";

    return (
        <TwoColCell
            primaryText={primaryText}
            secondaryText={<span className={statusClass}>{status}</span>}
        />
    );
}

function ScheduleDetailsCell({ item }: { item: WorkingScheduleTemplateWithWindows }) {
    const { windows } = item;

    // Group windows by day
    const windowsByDay: { [key: number]: any[] } = {};
    windows.forEach(window => {
        if (!windowsByDay[window.dayOfWeek]) {
            windowsByDay[window.dayOfWeek] = [];
        }
        windowsByDay[window.dayOfWeek].push(window);
    });

    const daysSummary = Object.keys(windowsByDay)
        .map(Number)
        .sort((a, b) => a - b)
        .map(day => DAY_NAMES[day])
        .join(", ");

    const totalWindows = windows.length;

    return (
        <TwoColCell
            primaryText={daysSummary || "No days configured"}
            secondaryText={`${totalWindows} time window${totalWindows !== 1 ? 's' : ''}`}
        />
    );
}

function SlotConfigCell({ item }: { item: WorkingScheduleTemplateWithWindows }) {
    const { slotDurationMinutes, bufferBeforeMinutes, bufferAfterMinutes } = item.template;

    return (
        <TwoColCell
            primaryText={`${slotDurationMinutes} min slots`}
            secondaryText={`Buffer: ${bufferBeforeMinutes}m / ${bufferAfterMinutes}m`}
        />
    );
}

function ConsultationTimeTable() {
    const store = useConsultationTimeStore();

    const columns: ColumnDef<WorkingScheduleTemplateWithWindows>[] = [
        {
            id: "name",
            headerRenderFn: () => "Schedule Name",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => item.template.name,
            width: { kind: "fixed", value: 200, min: 150 },
        },
        {
            id: "dateRange",
            headerRenderFn: () => "Effective Period",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => <DateRangeCell item={item} />,
            width: { kind: "fixed", value: 220, min: 200 },
        },
        {
            id: "schedule",
            headerRenderFn: () => "Working Days",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => <ScheduleDetailsCell item={item} />,
            width: { kind: "flex" },
        },
        {
            id: "slotConfig",
            headerRenderFn: () => "Slot Configuration",
            cellRenderFn: (item: WorkingScheduleTemplateWithWindows) => <SlotConfigCell item={item} />,
            width: { kind: "fixed", value: 180, min: 150 },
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
    ];

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.scheduleListState.isInit}
                isLoading={() => store.scheduleListState.isLoading}
                isError={() => store.scheduleListState.isError}
                isLoaded={() => store.scheduleListState.isLoaded}
                getError={() => store.scheduleListState.error as any}
                getData={() => store.items}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadScheduleList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        messsage="No consultation schedules"
                        description="Create a schedule to define working hours and time slots."
                        
                    />
                )}
            />
            <Observer>
                {() => store.scheduleListState.isLoaded ? (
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