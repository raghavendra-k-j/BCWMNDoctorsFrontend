// prescription-columns.tsx
import { useMemo } from "react";
import { Edit, Trash2 } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { PrescriptionRow } from "./prescription-store";

interface UsePrescriptionColumnsProps {
    onEdit: (index: number, row: PrescriptionRow) => void;
    onDelete: (index: number) => void;
    data: PrescriptionRow[];
    disabled?: boolean;
}

export function usePrescriptionColumns({
    onEdit,
    onDelete,
    data,
    disabled = false
}: UsePrescriptionColumnsProps) {
    const truncateText = (text: string, maxLength: number = 19) => {
        if (!text) return "";
        const trimmed = text.trim();
        if (trimmed.length <= maxLength) return trimmed;
        return trimmed.substring(0, maxLength) + "...";
    };

    const columns = useMemo<ColumnDef<PrescriptionRow>[]>(
        () => [
            {
                id: "medicineName",
                headerRenderFn: () => "Medicine Name",
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.medicineName.value || "", 25) || "-"
            },
            {
                id: "dose",
                headerRenderFn: () => "Dose",
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.dose.value || "", 15) || "-"
            },
            {
                id: "medIntakeTiming",
                headerRenderFn: () => "Timing",
                cellRenderFn: (row: PrescriptionRow) => {
                    const value = row.medIntakeTiming.value || "";
                    // Convert value to readable label
                    const labels: Record<string, string> = {
                        before_meal: "Before Meal",
                        after_meal: "After Meal",
                        with_meal: "With Meal",
                        empty_stomach: "Empty Stomach",
                        anytime: "Anytime"
                    };
                    return labels[value] || truncateText(value, 15) || "-";
                }
            },
            {
                id: "frequency",
                headerRenderFn: () => "Frequency",
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.frequency.value || "", 15) || "-"
            },
            {
                id: "duration",
                headerRenderFn: () => "Duration",
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.duration.value || "", 15) || "-"
            },
            {
                id: "instructions",
                headerRenderFn: () => "Instructions",
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.instructions.value || "", 30) || "-"
            },
            {
                id: "actions",
                headerRenderFn: () => "Actions",
                cellRenderFn: (row: PrescriptionRow) => {
                    // Find the actual index in the array
                    const actualIndex = data.indexOf(row);

                    return (
                        <ActionCell
                            actions={[
                                {
                                    label: "Edit",
                                    icon: Edit,
                                    onClick: () => onEdit(actualIndex, row),
                                    disabled
                                },
                                {
                                    label: "Delete",
                                    icon: Trash2,
                                    onClick: () => onDelete(actualIndex),
                                    variant: "destructive",
                                    disabled
                                }
                            ]}
                        />
                    );
                }
            }
        ],
        [onEdit, onDelete, data, disabled]
    );

    return columns;
}