import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Edit, Trash2, CheckCircle2, XCircle, Plus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import type { AvailabilityItem } from "@/domain/usermgmt/models/availability-models";
import { useUserAvailabilityStore } from "../context";
import { AvailabilityDrawer } from "./availability-drawer";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";

export function AvailabilitySection() {
    const store = useUserAvailabilityStore();
    const [deleteItem, setDeleteItem] = useState<AvailabilityItem | null>(null);
    const [editItem, setEditItem] = useState<AvailabilityItem | null>(null);

    const handleDelete = async () => {
        if (deleteItem) {
            console.log("Deleting availability:", deleteItem.id);
            // TODO: Implement actual delete logic via store
            setDeleteItem(null);
        }
    };

    const handleEdit = (item: AvailabilityItem) => {
        setEditItem(item);
    };

    const handleSave = async (data: any) => {
        console.log("Saving availability:", data);
        // TODO: Implement save logic via store
        setEditItem(null);
    };

    const columns = useMemo<ColumnDef<AvailabilityItem>[]>(() => [
        {
            id: "day",
            headerRenderFn: () => "Day & Hours",
            cellRenderFn: (item) => (
                <TwoColCell
                    primaryText={item.dayLabel}
                    secondaryText={item.timeRange}
                />
            ),
            width: { kind: "fixed", value: 150, min: 150 },
        },
        {
            id: "status",
            headerRenderFn: () => "Status",
            cellRenderFn: (item) => (
                <Badge
                    variant={item.isActive ? "success" : "secondary"}
                    className="text-xs"
                >
                    {item.isActive ? (
                        <CheckCircle2 className="size-3 mr-1" />
                    ) : (
                        <XCircle className="size-3 mr-1" />
                    )}
                    {item.isActive ? "Active" : "Inactive"}
                </Badge>
            ),
            width: { kind: "fixed", value: 100, min: 100 },
        },
        {
            id: "slotDuration",
            headerRenderFn: () => "Duration",
            cellRenderFn: (item) => (
                <span className="text-sm text-default">
                    {item.slotDuration} min
                </span>
            ),
            width: { kind: "fixed", value: 140, min: 140 },
        },
        {
            id: "recurring",
            headerRenderFn: () => "Repeats",
            cellRenderFn: (item) => (
                <span className="text-sm text-default">
                    {item.isRecurring ? "Weekly" : "One-time"}
                </span>
            ),
            width: { kind: "fixed", value: 110, min: 110 },
        },
        {
            id: "breaks",
            headerRenderFn: () => "Break Times",
            cellRenderFn: (item) => {
                if (item.breakSlots.length === 0) {
                    return <span className="text-sm text-secondary">No breaks</span>;
                }
                return (
                    <div className="flex items-center gap-1 text-xs text-default">
                        {item.breakSlots.map((slot, index) => (
                            <span key={index}>
                                {slot.start}-{slot.end}
                                {index < item.breakSlots.length - 1 && ", "}
                            </span>
                        ))}
                    </div>
                );
            },
        },
        {
            id: "effectivePeriod",
            headerRenderFn: () => "Period",
            cellRenderFn: (item) => (
                <TwoColCell
                    primaryText={formatDate(item.effectiveFrom)}
                    secondaryText={item.effectiveTo ? formatDate(item.effectiveTo) : "Ongoing"}
                />
            ),
            width: { kind: "fixed", value: 140, min: 140 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (item) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit schedule",
                            icon: Edit,
                            onClick: () => handleEdit(item)
                        },
                        {
                            label: "Delete schedule",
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
                const items = store.availabilityItems;
                const pageInfo = store.availabilityPageInfo;

                return (
                    <div>
                        {/* Header with Add Button */}
                        <div className="flex justify-end mb-4">
                            <AvailabilityDrawer
                                trigger={
                                    <Button size="sm">
                                        <Plus className="size-4 mr-2" />
                                        Add Schedule
                                    </Button>
                                }
                                onSave={handleSave}
                            />
                        </div>

                        {/* Data Table */}
                        <div className="border border-default rounded-lg overflow-hidden">
                            <DataTable
                                columns={columns}
                                isInit={() => store.availabilityState.isInit}
                                isLoading={() => store.availabilityState.isLoading}
                                isError={() => store.availabilityState.isError}
                                isLoaded={() => store.availabilityState.isLoaded}
                                getError={() => store.availabilityState.error as any}
                                getData={() => items}
                                errorRenderFn={(error) => {
                                    const appError = AppError.fromAny(error);
                                    return (
                                        <DataTableError
                                            message={appError.message}
                                            description={appError.description}
                                            retryOptions={{
                                                onRetry: () => store.loadAvailability()
                                            }}
                                        />
                                    );
                                }}
                                emptyRenderFn={() => (
                                    <DataTableEmpty
                                        description="No availability schedules configured yet. Add your first schedule to start accepting appointments."
                                    />
                                )}
                            />
                            {store.availabilityState.isLoaded && pageInfo && pageInfo.totalPages > 1 && (
                                <DataTableFooter
                                    currentPage={pageInfo.currentPage}
                                    pageSize={store.availabilityPageSize}
                                    totalItems={pageInfo.totalItems}
                                    onPageChange={(page) => store.changeAvailabilityPage(page)}
                                    onPageSizeChange={(size) => store.changeAvailabilityPageSize(size)}
                                />
                            )}
                        </div>

                        {/* Edit Drawer */}
                        <AvailabilityDrawer
                            item={editItem}
                            open={editItem !== null}
                            onOpenChange={(open) => !open && setEditItem(null)}
                            onSave={handleSave}
                        />

                        {/* Delete Confirmation Dialog */}
                        <DeleteConfirmationDialog
                            open={deleteItem !== null}
                            onOpenChange={(open) => !open && setDeleteItem(null)}
                            itemName={deleteItem ? `availability schedule for ${deleteItem.dayLabel}` : "this schedule"}
                            onConfirm={handleDelete}
                        />
                    </div>
                );
            }}
        </Observer>
    );
}
