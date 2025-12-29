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

  const renderTruncatedCell = (
    value: string,
    columnTitle: string,
    pregnancyNo: number,
    maxLength: number = 19,
    emptyText: string = "-"
  ) => {
    const truncated = truncateText(value, maxLength);

    if (typeof truncated === "string") {
      return truncated || emptyText;
    }

    return (
      <span>
        {truncated.text}
        <span
          className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
          onClick={(e) => {
            e.stopPropagation();
            onViewMore({
              title: columnTitle,
              content: value || emptyText,
              pregnancyNo
            });
          }}
        >
          ...
        </span>
      </span>
    );
  };

  const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(
    () => [
      {
        id: "pregnancyNo",
        headerRenderFn: () => t("table.columns.pregnancy_no"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.pregnancyNo.value || "",
            t("table.columns.pregnancy_no"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "year",
        headerRenderFn: () => t("table.columns.year"),
        cellRenderFn: (row: ObstetricHistoryRow) => {
          const val = row.pregnancyYear.value;
          if (!val) return "-";

          let displayVal = "";
          if (typeof val === "string") {
            const s = val.trim();
            if (/^\d{4}$/.test(s)) {
              displayVal = s;
            } else if (s.length >= 4 && /^\d{4}/.test(s.substring(0, 4))) {
              displayVal = s.substring(0, 4);
            } else {
              displayVal = s;
            }
          } else {
            displayVal = String(val);
          }

          return renderTruncatedCell(
            displayVal,
            t("table.columns.year"),
            Number(row.pregnancyNo.value) || 0,
            19
          );
        }
      },
      {
        id: "outcome",
        headerRenderFn: () => t("table.columns.outcome"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.pregnancyOutcome.value || "",
            t("table.columns.outcome"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "gestationalAge",
        headerRenderFn: () => t("table.columns.gestational_age"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.gestationalAge.value || "",
            t("table.columns.gestational_age"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "deliveryMode",
        headerRenderFn: () => t("table.columns.delivery_mode"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.modeOfDelivery.value || "",
            t("table.columns.delivery_mode"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "babyGender",
        headerRenderFn: () => t("table.columns.baby_gender"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.babyGender.value || "",
            t("table.columns.baby_gender"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "babyWeight",
        headerRenderFn: () => t("table.columns.baby_weight"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.babyWeight.value || "",
            t("table.columns.baby_weight"),
            Number(row.pregnancyNo.value) || 0,
            19
          )
      },
      {
        id: "risks",
        headerRenderFn: () => t("table.columns.risks"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.risks.value || "",
            t("table.columns.risks"),
            Number(row.pregnancyNo.value) || 0,
            19,
            t("table.no_risks")
          )
      },
      {
        id: "remarks",
        headerRenderFn: () => t("table.columns.remarks"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          renderTruncatedCell(
            row.remarks.value || "",
            t("table.columns.remarks"),
            Number(row.pregnancyNo.value) || 0,
            19,
            t("table.no_remarks")
          )
      },
      {
        id: "actions",
        headerRenderFn: () => t("table.columns.actions"),
        cellRenderFn: (row: ObstetricHistoryRow) => (
          <ActionCell
            actions={[
              {
                label: t("table.actions.edit"),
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