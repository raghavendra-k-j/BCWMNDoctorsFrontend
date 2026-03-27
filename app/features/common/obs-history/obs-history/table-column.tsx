import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Edit, Trash2, Eye } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TruncatedCell } from "@/features/shared/components/datatable/tablemodal";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "../context";
import type { ObstetricHistoryRow } from "./store";

interface UseObstetricHistoryColumnsProps {
  onEdit: (index: number, row: ObstetricHistoryRow) => void;
  onDelete: (index: number) => void;
  onView: (index: number, row: ObstetricHistoryRow) => void;
  readonly?: boolean;
  canView?: boolean;
  canCreate?: boolean;
  canEdit?: boolean;
}

export function useObstetricHistoryColumns({
  onEdit,
  onDelete,
  onView,
  readonly = false,
  canView = true,
  canCreate = true,
  canEdit = true
}: Omit<UseObstetricHistoryColumnsProps, 'onViewMore'>) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();



  const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(
    () => [
      {
        id: "pregnancyNo",
        headerRenderFn: () => t("table.columns.pregnancy_no"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          <TruncatedCell
            text={row.pregnancyNo.value || ""}
            title={t("table.columns.pregnancy_no")}
            maxLength={19}
          />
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

          return (
            <TruncatedCell
              text={displayVal}
              title={t("table.columns.year")}
              maxLength={19}
            />
          );
        }
      },
      {
        id: "gestationalAge",
        headerRenderFn: () => t("table.columns.gestational_age"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          <TruncatedCell
            text={row.gestationalAge.value || ""}
            title={t("table.columns.gestational_age")}
            maxLength={19}
          />
      },
      {
        id: "deliveryMode",
        headerRenderFn: () => t("table.columns.delivery_mode"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          <TruncatedCell
            text={row.modeOfDelivery.value || ""}
            title={t("table.columns.delivery_mode")}
            maxLength={19}
          />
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
          <TruncatedCell
            text={row.risks.value || ""}
            title={t("table.columns.risks")}
            maxLength={19}
          />
      },
      {
        id: "remarks",
        headerRenderFn: () => t("table.columns.remarks"),
        cellRenderFn: (row: ObstetricHistoryRow) =>
          <TruncatedCell
            text={row.remarks.value || ""}
            title={t("table.columns.remarks")}
            maxLength={19}
          />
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
    [store, t, onEdit, onDelete, onView, readonly, canView, canCreate, canEdit]
  );

  return columns;
}