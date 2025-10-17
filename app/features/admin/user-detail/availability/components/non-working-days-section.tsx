import { AppError } from "@/core/error/app-error";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2, RefreshCcw } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import type { NonWorkingDayItem } from "@/domain/usermgmt/models/non-working-day-models";
import { useUserAvailabilityStore } from "../context";
import { NonWorkingDayDrawer } from "./non-working-day-drawer";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";

export function NonWorkingDaysSection() {
    const store = useUserAvailabilityStore();
    const [deleteItem, setDeleteItem] = useState<NonWorkingDayItem | null>(null);
    const [editItem, setEditItem] = useState<NonWorkingDayItem | null>(null);

    const handleDelete = async () => {
        if (deleteItem) {
            console.log("Deleting non-working day:", deleteItem.id);
            // TODO: Implement actual delete logic via store
            setDeleteItem(null);
        }
    };

    const handleEdit = (item: NonWorkingDayItem) => {
        setEditItem(item);
    };

    const handleSave = async (data: any) => {
        console.log("Saving non-working day:", data);
        // TODO: Implement save logic via store
        setEditItem(null);
    };

    const columns = useMemo<ColumnDef<NonWorkingDayItem>[]>(() => [
        {
            id: "date",
            headerRenderFn: () => "Date",
            cellRenderFn: (item) => (
                <div>
                    <div className="text-sm font-medium text-strong">{item.formattedDate}</div>
                </div>
            ),
            width: { kind: "fixed", value: 150, min: 150 },
        },
        {
            id: "type",
            headerRenderFn: () => "Reason",
            cellRenderFn: (item) => (
                <span className="text-sm text-default">{item.typeLabel}</span>
            ),
            width: { kind: "fixed", value: 140, min: 140 },
        },
        {
            id: "description",
            headerRenderFn: () => "Details",
            cellRenderFn: (item) => (
                <span className="text-sm text-default">{item.description}</span>
            ),
        },
        {
            id: "recurrence",
            headerRenderFn: () => "Repeats",
            cellRenderFn: (item) => {
                if (item.recurrenceLabel === "None") {
                    return <span className="text-sm text-secondary">One-time</span>;
                }
                return (
                    <Badge variant="outline" className="text-xs">
                        <RefreshCcw className="size-3 mr-1" />
                        {item.recurrenceLabel}
                    </Badge>
                );
            },
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit closure",
                            icon: Edit,
                            onClick: () => handleEdit(item)
                        },
                        {
                            label: "Delete closure",
                            icon: Trash2,
                            onClick: () => setDeleteItem(item),
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80, min: 80 },
        },
    ], []);

    return (
        <Observer>
            {() => {
                const items = store.nonWorkingDaysItems;
                const pageInfo = store.nonWorkingDaysPageInfo;

                return (
                    <div>
                        {/* Action Button */}
                        <div className="flex justify-end mb-4">
                            <NonWorkingDayDrawer onSave={handleSave} />
                        </div>

                        {/* Data Table */}
                        <div className="border border-default rounded-lg overflow-hidden">
                            <DataTable
                                columns={columns}
                                isInit={() => store.nonWorkingDaysState.isInit}
                                isLoading={() => store.nonWorkingDaysState.isLoading}
                                isError={() => store.nonWorkingDaysState.isError}
                                isLoaded={() => store.nonWorkingDaysState.isLoaded}
                                getError={() => store.nonWorkingDaysState.error as any}
                                getData={() => items}
                                errorRenderFn={(error) => {
                                    const appError = AppError.fromAny(error);
                                    return (
                                        <DataTableError
                                            message={appError.message}
                                            description={appError.description}
                                            retryOptions={{
                                                onRetry: () => store.loadNonWorkingDays()
                                            }}
                                        />
                                    );
                                }}
                                emptyRenderFn={() => (
                                    <DataTableEmpty
                                        description="No unavailable dates set. Add holidays, vacations, or other closures to block appointments on specific dates."
                                    />
                                )}
                            />
                            {store.nonWorkingDaysState.isLoaded && pageInfo && pageInfo.totalPages > 1 && (
                                <DataTableFooter
                                    currentPage={pageInfo.currentPage}
                                    pageSize={store.nonWorkingDaysPageSize}
                                    totalItems={pageInfo.totalItems}
                                    onPageChange={(page) => store.changeNonWorkingDaysPage(page)}
                                    onPageSizeChange={(size) => store.changeNonWorkingDaysPageSize(size)}
                                />
                            )}
                        </div>

                        {/* Edit Drawer */}
                        <NonWorkingDayDrawer
                            item={editItem}
                            open={editItem !== null}
                            onOpenChange={(open) => !open && setEditItem(null)}
                            onSave={handleSave}
                        />

                        {/* Delete Confirmation Dialog */}
                        <DeleteConfirmationDialog
                            open={deleteItem !== null}
                            onOpenChange={(open) => !open && setDeleteItem(null)}
                            itemName={deleteItem ? `unavailable date on ${deleteItem.formattedDate}` : "this date"}
                            onConfirm={handleDelete}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}
