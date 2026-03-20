import { useMemo } from "react";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { Edit, Eye, Printer } from "lucide-react";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { useTranslation } from "react-i18next";
import type { ConsultationRecord } from "./store";
import { formatDate, formatTimeFromString } from "@/core/utils/date-fmt";
import { Checkbox } from "@/ui/components/checkbox";
import { Observer } from "mobx-react-lite";
import { useSessionStore } from "@/features/session/context";
import { canEditAncPncVisit, canPrintAncPncVisit } from "@/features/shared/permissions/patient-permissions";
interface UseConsultationColumnsProps {
  onEdit: (consultationId: string) => void;
  store: any;
  onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
  onPrint?: (visitId: number) => void;
  isPatientContext?: boolean;
}

export function useConsultationColumns({
  onEdit,
  store,
  onViewMore,
  onPrint,
  isPatientContext = false,
}: UseConsultationColumnsProps) {
  const sessionStore = useSessionStore();
  const { t } = useTranslation("visithistory");

  const canEdit = sessionStore.currentUser.isStaff ? canEditAncPncVisit(sessionStore.adminUser.sessionRole) : false;
  const canPrint = sessionStore.currentUser.isStaff ? canPrintAncPncVisit(sessionStore.adminUser.sessionRole) : true;
  const hasAnyActions = sessionStore.currentUser.isPatient ? true : (canEdit || canPrint);


  const truncateText = (text: string, maxLength: number = 18) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };

  const renderTruncatedCell = (
    value: string,
    columnTitle: string,
    visitNumber: string,
    maxLength: number = 18,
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
              visitNumber
            });
          }}
        >
          ...
        </span>
      </span>
    );
  };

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
        headerRenderFn: () => "#",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            `${row.visitId}`,
            "#",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "visitDateTime",
        width: { kind: "flex", min: 200 },
        headerRenderFn: () => t("visit.date"),
        cellRenderFn: (row: ConsultationRecord) => {
          if (!row.visitDate) return "-";
          const dateStr = formatDate(new Date(row.visitDate));
          // Use centralized formatter
          const timeStr = formatTimeFromString(row.visitTime);

          const dateTimeStr = timeStr && timeStr !== "-"
            ? `${dateStr} ${timeStr}`
            : dateStr;

          return renderTruncatedCell(
            dateTimeStr,
            "V Date & Time",
            row.visitId.toString(),
            24
          );
        },
      },


      {
        id: "visitCategory",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("visit.category"),
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitCategory || "",
            t("visit.category"),
            row.visitId.toString(),
            18
          )
      },
      {
        id: "visitType",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("visit.type"),
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitType || "",
            t("visit.type"),
            row.visitId.toString(),
            18
          )
      },
      {
        id: "status",
        width: { kind: "flex", min: 200 },
        headerRenderFn: () => t("status"),
        cellRenderFn: (row: ConsultationRecord) => {
          const display = row.patientStatus || "-";
          return renderTruncatedCell(
            display,
            t("status"),
            row.visitId.toString(),
            18
          );
        }
      },

      {
        id: "complaints",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("presenting.complaints"),
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.complaints || "",
            t("presenting.complaints"),
            row.visitId.toString(),
            18
          )
      },
      {
        id: "risks",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("risks"),
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            ` ${row.risks}`,
            t("risks"),
            row.visitId.toString(),
            18
          )
      },
      {
        id: "labs",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("labs.scans"),
        cellRenderFn: (row: ConsultationRecord) => {
          return renderTruncatedCell(
            row.test || "-",
            t("lab.tests"),
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "scans",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("scans.imaging"),
        cellRenderFn: (row: ConsultationRecord) => {
          return renderTruncatedCell(
            row.scans || "-",
            t("scans.imaging"),
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "followUpDate",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("follow.up.date"),
        cellRenderFn: (row: ConsultationRecord) => {
          if (!row.followUpDate) return "-";
          const dateStr = formatDate(new Date(row.followUpDate));
          return renderTruncatedCell(
            dateStr,
            t("follow.up.date"),
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "SeenBy",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => t("seen.by"),
        cellRenderFn: (row: ConsultationRecord) => {
          // Show row's doctor name, or fallback to current logged-in user if NOT patient context
          const fallback = !isPatientContext ? store.sessionStore?.adminUser?.fullName : "";
          const displayDoctor = row.doctorName || fallback || "";

          return renderTruncatedCell(
            displayDoctor,
            t("seen.by"),
            row.visitId.toString(),
            18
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
          headerRenderFn: () => t("actions"),
          cellRenderFn: (row: ConsultationRecord) => {
            // Use visitId as the primary identifier (fallback to visitHistoryId if needed)
            const recordId = row.visitHistoryId || row.visitId;

            return (
              <ActionCell
                actions={[
                  ...((!isPatientContext && canEdit) || isPatientContext ? [{
                    label: isPatientContext ? t("view.details") : t("edit.visit"),
                    icon: isPatientContext ? Eye : Edit,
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
                  }] : [])
                ]}
              />
            );
          }
        });
      }

      return cols;
    },
    [onEdit, onViewMore, onPrint, isPatientContext, canEdit, canPrint, hasAnyActions, t]
  );
}