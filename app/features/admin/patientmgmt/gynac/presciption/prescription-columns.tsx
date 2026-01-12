// prescription-columns.tsx
import { useMemo } from "react";
import { Edit } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { PrescriptionRow } from "./prescription-store";
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";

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
                headerRenderFn: () => t("columns.medicine_name"),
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
                    // Convert value to readable label
                    const labels: Record<string, string> = {
                        before_meal: t("labels.before_meal"),
                        after_meal: t("labels.after_meal"),
                        with_meal: t("labels.with_meal"),
                        empty_stomach: t("labels.empty_stomach"),
                        anytime: t("labels.anytime")
                    };
                    return labels[value] || truncateText(value, 15) || "-";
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