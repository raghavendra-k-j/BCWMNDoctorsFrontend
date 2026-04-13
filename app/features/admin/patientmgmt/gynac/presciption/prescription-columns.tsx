// prescription-columns.tsx
import { useMemo } from "react";
import { Edit, Trash2 } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { PrescriptionRow } from "./prescription-store";
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";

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

    const columns = useMemo<ColumnDef<PrescriptionRow>[]>(
        () => [
            {
                id: "medicineName",
                headerRenderFn: () => t("columns.medicine.name"),
                cellRenderFn: (row: PrescriptionRow) =>
                    row.medicineName.value ? <OverflowText text={row.medicineName.value} maxWidth="180px" /> : "-"
            },
            {
                id: "dose",
                headerRenderFn: () => t("columns.dose"),
                cellRenderFn: (row: PrescriptionRow) =>
                    row.dose.value ? <OverflowText text={row.dose.value} maxWidth="100px" /> : "-"
            },
            {
                id: "medIntakeTiming",
                headerRenderFn: () => t("columns.timing"),
                cellRenderFn: (row: PrescriptionRow) => {
                    const value = row.medIntakeTiming.value || "";
                    const label = MedicineTiming.getLabel(value) || value;
                    return label ? <OverflowText text={label} maxWidth="100px" /> : "-";
                }
            },
            {
                id: "frequency",
                headerRenderFn: () => t("columns.frequency"),
                cellRenderFn: (row: PrescriptionRow) =>
                    row.frequency.value ? <OverflowText text={row.frequency.value} maxWidth="100px" /> : "-"
            },
            {
                id: "routeOfAdministration",
                headerRenderFn: () => "Route",
                cellRenderFn: (row: PrescriptionRow) =>
                    row.routeOfAdministration.value ? <OverflowText text={row.routeOfAdministration.value} maxWidth="100px" /> : "-"
            },
            {
                id: "duration",
                headerRenderFn: () => t("columns.duration"),
                cellRenderFn: (row: PrescriptionRow) =>
                    row.duration.value ? <OverflowText text={row.duration.value} maxWidth="100px" /> : "-"
            },
            {
                id: "instructions",
                headerRenderFn: () => t("columns.instructions"),
                cellRenderFn: (row: PrescriptionRow) =>
                    row.instructions.value ? <OverflowText text={row.instructions.value} maxWidth="200px" /> : "-"
            },
            {
                id: "actions",
                sticky: "right",
                width: { kind: "fixed", value: 30 },
                headerRenderFn: () => "",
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