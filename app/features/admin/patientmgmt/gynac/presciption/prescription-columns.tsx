// prescription-columns.tsx
import { useMemo } from "react";
import { Edit, Trash2 } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { PrescriptionRow } from "./prescription-store";
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";

interface UsePrescriptionColumnsProps {
    onEdit: (index: number, row: PrescriptionRow) => void;
    onDelete: (index: number, row: PrescriptionRow) => void;
    data: PrescriptionRow[];
    disabled?: boolean;
}

export function usePrescriptionColumns({
    onEdit,
    onDelete,
    data,
    disabled = false
}: UsePrescriptionColumnsProps) {
    const { t } = useTranslation(prescriptionNamespace);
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
                headerRenderFn: () => t("columns.medicine.name"),
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.medicineName.value || "", 25) || "-"
            },
            {
                id: "dose",
                headerRenderFn: () => t("columns.dose"),
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.dose.value || "", 15) || "-"
            },
            {
                id: "medIntakeTiming",
                headerRenderFn: () => t("columns.timing"),
                cellRenderFn: (row: PrescriptionRow) => {
                    const value = row.medIntakeTiming.value || "";
                    return MedicineTiming.getLabel(value) || truncateText(value, 15) || "-";
                }
            },
            {
                id: "frequency",
                headerRenderFn: () => t("columns.frequency"),
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.frequency.value || "", 15) || "-"
            },
            {
                id: "duration",
                headerRenderFn: () => t("columns.duration"),
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.duration.value || "", 15) || "-"
            },
            {
                id: "instructions",
                headerRenderFn: () => t("columns.instructions"),
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.instructions.value || "", 30) || "-"
            },
            {
                id: "actions",
                sticky: "right",
                width: { kind: "fixed", value: 30 },
                headerRenderFn: () => t("columns.actions"),
                cellRenderFn: (row: PrescriptionRow) => {
                    // Find the actual index in the array
                    const actualIndex = data.indexOf(row);

                    return (
                        <ActionCell
                            actions={[
                                {
                                    label: t("columns.edit"),
                                    icon: Edit,
                                    onClick: () => onEdit(actualIndex, row),
                                    disabled
                                },
                                {
                                    label: t("columns.delete"),
                                    icon: Trash2,
                                    onClick: () => onDelete(actualIndex, row),
                                    disabled,
                                    variant: "destructive"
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