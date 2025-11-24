// obstetric-history-columns.tsx
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2 } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import type { ObstetricHistoryRow } from "./store";

interface UseObstetricHistoryColumnsProps {
  onEdit: (index: number, row: ObstetricHistoryRow) => void;
  onDelete: (index: number) => void;
  onViewMore: (data: {
    title: string;
    content: string;
    pregnancyNo: number;
  }) => void;
}

export function useObstetricHistoryColumns({
  onEdit,
  onDelete,
  onViewMore
}: UseObstetricHistoryColumnsProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();

  const truncateText = (text: string, maxLength: number = 19) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };

  const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(
    () => [
      {
        id: "pregnancyNo",
        headerRenderFn: () => t("table_column_pregnancy_no"),
        cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyNo.value || "-"
      },
      {
        id: "year",
        headerRenderFn: () => t("table_column_year"),
        cellRenderFn: (row: ObstetricHistoryRow) => {
          const val = row.pregnancyYear.value;
          if (!val) return "-";
          if (typeof val === "string") {
            const s = val.trim();
            if (/^\d{4}$/.test(s)) return s;
            if (s.length >= 4 && /^\d{4}/.test(s.substring(0, 4))) {
              return s.substring(0, 4);
            }
            return s;
          }
          return String(val);
        }
      },
      {
        id: "outcome",
        headerRenderFn: () => t("table_column_outcome"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          row.pregnancyOutcome.value || "-"
      },
      {
        id: "gestationalAge",
        headerRenderFn: () => t("table_column_gestational_age"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          row.gestationalAge.value || "-"
      },
      {
        id: "deliveryMode",
        headerRenderFn: () => t("table_column_delivery_mode"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          row.modeOfDelivery.value || "-"
      },
      {
        id: "babyGender",
        headerRenderFn: () => t("table_column_baby_gender"),
        cellRenderFn: (row: ObstetricHistoryRow) => row.babyGender.value || "-"
      },
      {
        id: "babyWeight",
        headerRenderFn: () => t("table_column_baby_weight"),
        cellRenderFn: (row: ObstetricHistoryRow) => row.babyWeight.value || "-"
      },
      {
        id: "risks",
        headerRenderFn: () => t("table_column_risks"),
        cellRenderFn: (row: ObstetricHistoryRow) => {
          const risksValue = row.risks.value;
          const truncated = truncateText(risksValue, 19);

          if (typeof truncated === "string") {
            return truncated || "-";
          }

          return (
            <span>
              {truncated.text}
              <span
                className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewMore({
                    title: t("table_column_risks"),
                    content: risksValue || t("table_no_risks"),
                    pregnancyNo: Number(row.pregnancyNo.value) || 0
                  });
                }}
              >
                ...
              </span>
            </span>
          );
        }
      },
      {
        id: "remarks",
        headerRenderFn: () => t("table_column_remarks"),
        cellRenderFn: (row: ObstetricHistoryRow) => {
          const remarksValue = row.remarks.value;
          const truncated = truncateText(remarksValue, 19);

          if (typeof truncated === "string") {
            return truncated || "-";
          }

          return (
            <span>
              {truncated.text}
              <span
                className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewMore({
                    title: t("table_column_remarks"),
                    content: remarksValue || t("table_no_remarks"),
                    pregnancyNo: Number(row.pregnancyNo.value) || 0
                  });
                }}
              >
                ...
              </span>
            </span>
          );
        }
      },
      {
        id: "actions",
        headerRenderFn: () => t("table_column_actions"),
        cellRenderFn: (row: ObstetricHistoryRow) => (
          <ActionCell
            actions={[
              {
                label: t("table_action_edit"),
                icon: Edit,
                onClick: () => {
                  const idx = store.ObstetricHistory.findIndex(
                    (r) =>
                      (r.pregnancyNo?.value ?? "") ===
                      (row.pregnancyNo?.value ?? "")
                  );
                  onEdit(idx >= 0 ? idx : -1, row);
                }
              },
              // {
              //   label: t("table_action_delete"),
              //   icon: Trash2,
              //   onClick: () => {
              //     const idx = store.ObstetricHistory.findIndex(
              //       (r) =>
              //         (r.pregnancyNo?.value ?? "") ===
              //         (row.pregnancyNo?.value ?? "")
              //     );
              //     if (idx >= 0) onDelete(idx);
              //   },
              //   variant: "destructive"
              // }
            ]}
          />
        )
      }
    ],
    [store, t, onEdit, onDelete, onViewMore]
  );

  return columns;
}
