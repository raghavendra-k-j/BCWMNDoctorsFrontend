import { useMemo } from "react";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { Edit, Eye, Printer, Repeat, AlertTriangle, FileText } from "lucide-react";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { useTranslation } from "react-i18next";
import type { ConsultationRecord } from "./store";
import { formatDate, formatTimeFromString } from "@/core/utils/date-fmt";
import { Checkbox } from "@/ui/components/checkbox";
import { Observer } from "mobx-react-lite";
import { useSessionStore } from "@/features/session/context";
import { canEditAncPncVisit, canPrintAncPncVisit } from "@/features/shared/permissions/patient-permissions";
import { TruncatedCell } from "@/features/shared/components/datatable/tablemodal";
import { AscDescSort, AscDescSortValue } from "@/features/shared/components/datatable";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import dayjs from "dayjs";

export type ConsultationSortField = "visitId" | "visitDate" | "followUpDate" | "doctorName";

function toAscDescValue(dir: SortDirection | null): AscDescSortValue {
  if (dir === "ASC") return AscDescSortValue.ASC;
  if (dir === "DESC") return AscDescSortValue.DESC;
  return AscDescSortValue.NONE;
}

function fromAscDescValue(value: AscDescSortValue): SortDirection | null {
  if (value === AscDescSortValue.ASC) return "ASC";
  if (value === AscDescSortValue.DESC) return "DESC";
  return null;
}

function isVisitEditable(visitDate: string, visitTime?: string): boolean {
  if (!visitDate) return false;
  // ANC backend returns visitDate as string, visitTime as string (HH:mm)
  const dateTimeStr = visitTime ? `${visitDate}T${visitTime}` : visitDate;
  const visitDateTime = dayjs(dateTimeStr);
  if (!visitDateTime.isValid()) return false;

  const now = dayjs();
  const hoursDiff = now.diff(visitDateTime, "hour");
  return hoursDiff < 24;
}

interface UseConsultationColumnsProps {
  onEdit: (consultationId: string) => void;
  store: any;
  onPrint?: (visitId: number) => void;
  onFollowUp?: (row: ConsultationRecord) => void;
  onTriage?: (row: ConsultationRecord) => void;
  onReportsReview?: (row: ConsultationRecord) => void;
  isPatientContext?: boolean;
  sortField?: ConsultationSortField | null;
  sortDirection?: SortDirection | null;
  onSortChange?: (field: ConsultationSortField, dir: SortDirection | null) => void;
}


export function useConsultationColumns({
  onEdit,
  store,
  onPrint,
  onFollowUp,
  onTriage,
  onReportsReview,
  isPatientContext = false,
  sortField = null,
  sortDirection = null,
  onSortChange,
}: UseConsultationColumnsProps) {
  const getSortDir = (field: ConsultationSortField): SortDirection | null =>
    sortField === field ? sortDirection : null;

  const sessionStore = useSessionStore();
  const { t } = useTranslation("visithistory");

  const canEdit = sessionStore.currentUser.isStaff ? canEditAncPncVisit(sessionStore.adminUser.sessionRole) : false;
  const canPrint = sessionStore.currentUser.isStaff ? canPrintAncPncVisit(sessionStore.adminUser.sessionRole) : true;
  const hasAnyActions = sessionStore.currentUser.isPatient ? true : (canEdit || canPrint);




  return useMemo<ColumnDef<ConsultationRecord>[]>(
    () => {
      const cols: ColumnDef<ConsultationRecord>[] = [
        {
          id: "select",
          headerRenderFn: () => (
            <Observer>
              {() => (
                <Checkbox
                  checked={
                    store.consultations.length > 0 &&
                    store.consultations.every((item: any) =>
                      item.visitId ? store.selectedItems.has(item.visitId) : false
                    )
                  }
                  onCheckedChange={(checked) => {
                    if (checked) store.selectAllItems();
                    else store.clearSelection();
                  }}
                />
              )}
            </Observer>
          ),
          cellRenderFn: (row: ConsultationRecord) => (
            <Observer>
              {() => (
                <Checkbox
                  checked={!!row.visitId && store.selectedItems.has(row.visitId)}
                  onCheckedChange={() => {
                    if (row.visitId) store.toggleItemSelection(row.visitId);
                  }}
                />
              )}
            </Observer>
          ),
        },
        {
          id: "visitId",
          width: { kind: "fixed", value: 60 },
          headerRenderFn: () => "V No.",
          headerTrailing: onSortChange ? () => (
            <AscDescSort
              key={getSortDir("visitId") ?? "NONE"}
              value={toAscDescValue(getSortDir("visitId"))}
              onChange={(v) => onSortChange("visitId", fromAscDescValue(v))}
            />
          ) : undefined,
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={`${row.visitId}`}
              title={`# (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "visitDateTime",
          width: { kind: "flex", min: 200 },
          headerRenderFn: () => t("date.header"),
          headerTrailing: onSortChange ? () => (
            <AscDescSort
              key={getSortDir("visitDate") ?? "NONE"}
              value={toAscDescValue(getSortDir("visitDate"))}
              onChange={(v) => onSortChange("visitDate", fromAscDescValue(v))}
            />
          ) : undefined,
          cellRenderFn: (row: ConsultationRecord) => {
            if (!row.visitDate) return "-";
            const dateStr = formatDate(new Date(row.visitDate));
            const timeStr = formatTimeFromString(row.visitTime);

            const dateTimeStr = timeStr && timeStr !== "-"
              ? `${dateStr} ${timeStr}`
              : dateStr;

            return (
              <TruncatedCell
                text={dateTimeStr}
                title={`V Date & Time (Visit #${row.visitId})`}
                maxLength={24}
              />
            );
          },

        },


        {
          id: "visitCategory",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("category.header"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.visitCategory || ""}
              title={`${t("visit.category")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "visitType",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("type.header"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.visitType || ""}
              title={`${t("visit.type")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "status",
          width: { kind: "flex", min: 200 },
          headerRenderFn: () => t("status"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.patientStatus || "-"}
              title={`${t("status")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },

        {
          id: "complaints",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("presenting.complaints"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.complaints || ""}
              title={`${t("presenting.complaints")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "risks",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("risks"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={`${row.risks}`}
              title={`${t("risks")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "labs",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("labs.table.header"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.test || "-"}
              title={`${t("lab.tests")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "scans",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("scans.header"),
          cellRenderFn: (row: ConsultationRecord) => (
            <TruncatedCell
              text={row.scans || "-"}
              title={`${t("scans.imaging")} (Visit #${row.visitId})`}
              maxLength={18}
            />
          )

        },
        {
          id: "followUpDate",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("follow.up.header"),
          headerTrailing: onSortChange ? () => (
            <AscDescSort
              key={getSortDir("followUpDate") ?? "NONE"}
              value={toAscDescValue(getSortDir("followUpDate"))}
              onChange={(v) => onSortChange("followUpDate", fromAscDescValue(v))}
            />
          ) : undefined,
          cellRenderFn: (row: ConsultationRecord) => {
            if (!row.followUpDate) return "-";
            const dateStr = formatDate(new Date(row.followUpDate));
            return (
              <TruncatedCell
                text={dateStr}
                title={`${t("follow.up.date")} (Visit #${row.visitId})`}
                maxLength={18}
              />
            );
          }

        },
        {
          id: "SeenBy",
          width: { kind: "flex", min: 160 },
          headerRenderFn: () => t("seen.by"),
          headerTrailing: onSortChange ? () => (
            <AscDescSort
              key={getSortDir("doctorName") ?? "NONE"}
              value={toAscDescValue(getSortDir("doctorName"))}
              onChange={(v) => onSortChange("doctorName", fromAscDescValue(v))}
            />
          ) : undefined,
          cellRenderFn: (row: ConsultationRecord) => {
            const fallback = !isPatientContext ? store.sessionStore?.adminUser?.fullName : "";
            const displayDoctor = row.doctorName || fallback || "";

            return (
              <TruncatedCell
                text={displayDoctor}
                title={`${t("seen.by")} (Visit #${row.visitId})`}
                maxLength={18}
              />
            );
          }

        },


      ];

      // Only add Action column if there are actions to display
      if (hasAnyActions) {
        cols.push({
          id: "actions",
          sticky: 'right',
          width: { kind: "flex", min: 0 },
          headerRenderFn: () => "",
          cellRenderFn: (row: ConsultationRecord) => {
            // Use visitId as the primary identifier (fallback to visitHistoryId if needed)
            const recordId = row.visitHistoryId || row.visitId;
            const editable = isVisitEditable(row.visitDate || "", row.visitTime);

            return (
              <ActionCell
                actions={[
                  ...((!isPatientContext && canEdit) || isPatientContext ? [{
                    label: isPatientContext ? t("view.details") : (editable ? t("edit.visit") : t("view.visit")),
                    icon: (isPatientContext || !editable) ? Eye : Edit,
                    onClick: () => {
                      // For patient context, onEdit is mapped to handleViewDetail
                      onEdit(String(recordId));
                    }
                  }] : []),
                  ...(((onPrint || isPatientContext) && row.visitId && (isPatientContext || canPrint)) ? [{
                    label: t("print"),
                    icon: Printer,
                    onClick: () => {
                      if (isPatientContext) {
                        store.printConsultation?.(row.visitId!, sessionStore.patientUser?.fullName || "");
                      } else if (onPrint) {
                        onPrint(row.visitId!);
                      }
                    }
                  }] : []),
                  ...(!isPatientContext && row.visitId ? [
                    {
                      label: t("follow.up"),
                      icon: Repeat,
                      onClick: () => onFollowUp?.(row)
                    },
                    {
                      label: t("triage"),
                      icon: AlertTriangle,
                      onClick: () => onTriage?.(row)
                    },
                    {
                      label: t("reports.review"),
                      icon: FileText,
                      onClick: () => onReportsReview?.(row)
                    }
                  ] : [])
                ]}
              />
            );
          }
        });
      }

      return cols;
    },
    [onEdit, onPrint, onFollowUp, onTriage, onReportsReview, isPatientContext, canEdit, canPrint, hasAnyActions, t, sortField, sortDirection, onSortChange]

  );
}