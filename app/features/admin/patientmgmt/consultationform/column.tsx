// prescription-columns.tsx
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2 } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { useConsultationFormStore } from "./context";
import type { PrescriptionRow } from "./store";

interface UsePrescriptionColumnsProps {
  onEdit: (index: number, row: PrescriptionRow) => void;
  onDelete: (index: number) => void;
}

export function usePrescriptionColumns({
  onEdit,
  onDelete
}: UsePrescriptionColumnsProps) {
  const { t } = useTranslation();
  const store = useConsultationFormStore();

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
        headerRenderFn: () => "Prescription Name",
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
    //   {
    //     id: "route",
    //     headerRenderFn: () => "Route",
    //     cellRenderFn: (row: PrescriptionRow) =>
    //       truncateText(row.route.value || "", 15) || "-"
    //   },
      {
        id: "instructions",
        headerRenderFn: () => "Instructions",
        cellRenderFn: (row: PrescriptionRow) =>
          truncateText(row.instructions.value || "", 30) || "-"
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (row: PrescriptionRow) => (
          <ActionCell
            actions={[
              {
                label: "Edit",
                icon: Edit,
                onClick: () => {
                  const idx = store.prescriptions.findIndex(
                    (r) => r === row
                  );
                  onEdit(idx >= 0 ? idx : -1, row);
                }
              },
           
            ]}
          />
        )
      }
    ],
    [store, onEdit, onDelete]
  );

  return columns;
}