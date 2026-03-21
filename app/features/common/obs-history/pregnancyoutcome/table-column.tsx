import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2, Eye } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "../context";
import type { ObstetricHistoryRow } from "./store";

interface UseObstetricHistoryColumnsProps {
  onEdit: (index: number, row: ObstetricHistoryRow) => void;
  onDelete: (index: number) => void;
  onView: (index: number, row: ObstetricHistoryRow) => void;
  onViewMore: (data: {
    title: string;
    content: string;
    pregnancyNo: number;
  }) => void;
  readonly?: boolean;
  canView?: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
}

export function useObstetricHistoryColumns({
  onEdit,
  onDelete,
  onView,
  onViewMore,
  readonly = false,
  canView = true,
  canCreate = true,
  canEdit = true
}: UseObstetricHistoryColumnsProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();

  const truncateText = (text: any, maxLength: number = 19) => {
    if (!text) return "";

    // Convert non-string values to string
    let stringValue: string;
    if (typeof text === 'string') {
      stringValue = text;
    } else if (Array.isArray(text)) {
      // If it's an array, join with commas
      stringValue = text.map(item => {
        if (typeof item === 'object' && item !== null) {
          // For risk objects: { complication, isRisk, planOfmanagement }
          return item.complication || JSON.stringify(item);
        }
        return String(item);
      }).join(", ");
    } else if (typeof text === 'object' && text !== null) {
      // For objects, try to stringify
      stringValue = JSON.stringify(text);
    } else {
      stringValue = String(text);
    }

    const trimmed = stringValue.trim();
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
        id: "babyDetails",
        headerRenderFn: () => "Baby Details",
        cellRenderFn: (row: ObstetricHistoryRow) => {
          const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim());
          const genders = (row.babyGender.value || "").split(",").map(s => s.trim());
          const weights = (row.babyWeight.value || "").split(",").map(s => s.trim());

          // Filter out empty entries if any (though usually indices match)
          const count = Math.max(outcomes.length, genders.length, weights.length);

          if (count === 0 || (count === 1 && !outcomes[0] && !genders[0] && !weights[0])) {
            return "-";
          }

          return (
            <div className="flex flex-col gap-1 py-1">
              {Array.from({ length: count }).map((_, i) => {
                // If all three for this index are empty, skip (unless it's the only one and we want to show it exists but empty)
                if (!outcomes[i] && !genders[i] && !weights[i]) return null;

                return (
                  <div key={i} className="text-xs whitespace-nowrap">
                    <span className="font-semibold text-primary/70 mr-1">{i + 1}.</span>
                    <span className="font-medium text-on-surface">
                      {outcomes[i] || "-"}
                    </span>
                    <span className="mx-1 text-tertiary">|</span>
                    <span className="text-on-surface/80">
                      {genders[i] || "-"}
                    </span>
                    <span className="mx-1 text-tertiary">|</span>
                    <span className="text-on-surface/80">
                      {weights[i] ? `${weights[i]}g` : "-"}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        }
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
            t("-")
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
            t("-")
          )
      },
      ...(canView || canEdit ? [{
        id: "actions",
        sticky: "right" as const,
        headerRenderFn: () => t("table.columns.actions"),
        cellRenderFn: (row: ObstetricHistoryRow) => (
          <ActionCell
            actions={[
              ...(canView ? [{
                label: t("table.actions.view"),
                icon: Eye,
                onClick: async () => {
                  try {
                    // Refresh data from API as requested
                    if (store.patientId) {
                      await store.loadObstetricHistory(store.patientId);
                    }

                    const idx = store.ObstetricHistory.findIndex(
                      (r) =>
                        (r.pregnancyNo?.value ?? "") ===
                        (row.pregnancyNo?.value ?? "")
                    );
                    onView(idx >= 0 ? idx : -1, row);
                  } catch (error) {
                    // Fallback to existing view if fetch fails
                    const idx = store.ObstetricHistory.findIndex(
                      (r) =>
                        (r.pregnancyNo?.value ?? "") ===
                        (row.pregnancyNo?.value ?? "")
                    );
                    onView(idx >= 0 ? idx : -1, row);
                  }
                }
              }] : []),
              ...(!readonly && canEdit ? [{
                label: t("table.actions.edit"),
                icon: Edit,
                onClick: async () => {
                  try {
                    // Refresh data from API as requested
                    if (store.patientId) {
                      await store.loadObstetricHistory(store.patientId);
                    }

                    const idx = store.ObstetricHistory.findIndex(
                      (r) =>
                        (r.pregnancyNo?.value ?? "") ===
                        (row.pregnancyNo?.value ?? "")
                    );
                    onEdit(idx >= 0 ? idx : -1, row);
                  } catch (error) {
                    // Fallback
                    const idx = store.ObstetricHistory.findIndex(
                      (r) =>
                        (r.pregnancyNo?.value ?? "") ===
                        (row.pregnancyNo?.value ?? "")
                    );
                    onEdit(idx >= 0 ? idx : -1, row);
                  }
                }
              }] : [])
            ]}
          />
        )
      }] : [])
    ],
    [store, t, onEdit, onDelete, onView, onViewMore, readonly, canView, canCreate, canEdit]
  );

  return columns;
}