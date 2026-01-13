// prescription-columns.tsx
import { useMemo } from "react";
import { Edit } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { PrescriptionRow } from "./prescription-store";
<<<<<<< HEAD
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";
=======
>>>>>>> origin/feature/medical-history

interface UsePrescriptionColumnsProps {
    onEdit: (index: number, row: PrescriptionRow) => void;
    data: PrescriptionRow[];
    disabled?: boolean;
}

export function usePrescriptionColumns({
    onEdit,
    data,
    disabled = false
}: UsePrescriptionColumnsProps) {
<<<<<<< HEAD
    const { t } = useTranslation(prescriptionNamespace);
=======
>>>>>>> origin/feature/medical-history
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
<<<<<<< HEAD
                headerRenderFn: () => t("columns.medicine.name"),
=======
                headerRenderFn: () => "Medicine Name",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.medicineName.value || "", 25) || "-"
            },
            {
                id: "dose",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.dose"),
=======
                headerRenderFn: () => "Dose",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.dose.value || "", 15) || "-"
            },
            {
                id: "medIntakeTiming",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.timing"),
=======
                headerRenderFn: () => "Timing",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) => {
                    const value = row.medIntakeTiming.value || "";
                    // Convert value to readable label
                    const labels: Record<string, string> = {
<<<<<<< HEAD
                        before_meal: t("labels.before.meal"),
                        after_meal: t("labels.after.meal"),
                        with_meal: t("labels.with.meal"),
                        empty_stomach: t("labels.empty.stomach"),
                        anytime: t("labels.anytime")
=======
                        before_meal: "Before Meal",
                        after_meal: "After Meal",
                        with_meal: "With Meal",
                        empty_stomach: "Empty Stomach",
                        anytime: "Anytime"
>>>>>>> origin/feature/medical-history
                    };
                    return labels[value] || truncateText(value, 15) || "-";
                }
            },
            {
                id: "frequency",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.frequency"),
=======
                headerRenderFn: () => "Frequency",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.frequency.value || "", 15) || "-"
            },
            {
                id: "duration",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.duration"),
=======
                headerRenderFn: () => "Duration",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.duration.value || "", 15) || "-"
            },
            {
                id: "instructions",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.instructions"),
=======
                headerRenderFn: () => "Instructions",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) =>
                    truncateText(row.instructions.value || "", 30) || "-"
            },
            {
                id: "actions",
<<<<<<< HEAD
                headerRenderFn: () => t("columns.actions"),
=======
                headerRenderFn: () => "Actions",
>>>>>>> origin/feature/medical-history
                cellRenderFn: (row: PrescriptionRow) => {
                    // Find the actual index in the array
                    const actualIndex = data.indexOf(row);

                    return (
                        <ActionCell
                            actions={[
                                {
<<<<<<< HEAD
                                    label: t("columns.edit"),
=======
                                    label: "Edit",
>>>>>>> origin/feature/medical-history
                                    icon: Edit,
                                    onClick: () => onEdit(actualIndex, row),
                                    disabled
                                },
                            ]}
                        />
                    );
                }
            }
        ],
        [onEdit, data, disabled]
    );

    return columns;
}