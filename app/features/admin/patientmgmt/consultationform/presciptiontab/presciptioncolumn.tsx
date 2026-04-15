// prescription-columns.tsx (Fixed)
import { useMemo } from "react";
import { Edit } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { useConsultationFormStore } from "../context";
import type { PrescriptionRow } from "../../shared/prescription/types";
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";

interface UsePrescriptionColumnsProps {
  onEdit: (index: number, row: PrescriptionRow) => void;
  onDelete: (index: number) => void;
}

export function usePrescriptionColumns({
  onEdit,
  onDelete
}: UsePrescriptionColumnsProps) {
  const store = useConsultationFormStore();

  const columns = useMemo<ColumnDef<PrescriptionRow>[]>(
    () => [
      {
        id: "medicineName",
        headerRenderFn: () => "Prescription Name",
        cellRenderFn: (row: PrescriptionRow) =>
          row.medicineName.value ? <OverflowText text={row.medicineName.value} maxWidth="180px" /> : "-"
      },
      {
        id: "dose",
        headerRenderFn: () => "Dose",
        cellRenderFn: (row: PrescriptionRow) =>
          row.dose.value ? <OverflowText text={row.dose.value} maxWidth="100px" /> : "-"
      },
      {
        id: "routeOfAdministration",
        headerRenderFn: () => "Route",
        cellRenderFn: (row: PrescriptionRow) =>
          row.routeOfAdministration.value ? <OverflowText text={row.routeOfAdministration.value} maxWidth="100px" /> : "-"
      },
      {
        id: "medIntakeTiming",
        headerRenderFn: () => "Timing",
        cellRenderFn: (row: PrescriptionRow) =>
          row.medIntakeTiming.value ? <OverflowText text={row.medIntakeTiming.value} maxWidth="100px" /> : "-"
      },
      {
        id: "frequency",
        headerRenderFn: () => "Frequency",
        cellRenderFn: (row: PrescriptionRow) =>
          row.frequency.value ? <OverflowText text={row.frequency.value} maxWidth="100px" /> : "-"
      },
      {
        id: "duration",
        headerRenderFn: () => "Duration",
        cellRenderFn: (row: PrescriptionRow) =>
          row.duration.value ? <OverflowText text={row.duration.value} maxWidth="100px" /> : "-"
      },
      {
        id: "instructions",
        headerRenderFn: () => "Instructions",
        cellRenderFn: (row: PrescriptionRow) =>
          row.instructions.value ? <OverflowText text={row.instructions.value} maxWidth="200px" /> : "-"
      },
    ],
    [store, onEdit, onDelete]
  );

  const finalColumns = useMemo(() => {
    if (store.isReadOnly) {
      return columns;
    }
    return [
      ...columns,
      {
        id: "actions",
        sticky: "right" as const,
        headerRenderFn: () => "",
        cellRenderFn: (row: PrescriptionRow) => (
          <ActionCell
            actions={[
              {
                label: "Edit",
                icon: Edit,
                onClick: () => {
                  const idx = store.prescriptionStore.prescriptionsList.findIndex(
                    (r: PrescriptionRow) => r === row
                  );
                  onEdit(idx >= 0 ? idx : -1, row);
                }
              },
            ]}
          />
        )
      }
    ];
  }, [columns, store.isReadOnly, onEdit, store.prescriptionStore.prescriptionsList]);

  return finalColumns;
}