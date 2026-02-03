import { useMemo } from "react";
import type { ColumnDef } from "@/features/shared/components/datatable/data-table-models";
import { Edit, Eye } from "lucide-react";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ConsultationFormStore, ConsultationRecord } from "./store";
import { formatDate } from "@/core/utils/date-fmt";

interface UseConsultationColumnsProps {
  onEdit: (consultationId: string) => void;
  store: ConsultationFormStore;
  onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
  isPatientContext?: boolean;
}

export function useConsultationColumns({
  onEdit,
  store,
  onViewMore,
  isPatientContext = false,
}: UseConsultationColumnsProps) {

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
    () => [
      {
        id: "visitId",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Visit Number",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            `${row.visitId}`,
            "Visit Number",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "visitDate",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Visit Date",
        cellRenderFn: (row: ConsultationRecord) => {
          const dateStr = formatDate(new Date(row.visitDate));
          return renderTruncatedCell(
            dateStr,
            "Visit Date",
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "visitCategory",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "visitCategory",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitCategory || "",
            "Consultation Type",
            row.visitId.toString(),
            18
          )
      },

      {
        id: "complaints",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Chief Complaints",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.complaints || "",
            "Chief Complaints",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "risks",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Risks",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            ` ${row.risks}`,
            "risks",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "diagnosis",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Diagnosis",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.diagnosis || "",
            "Lab/Scan test ",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "followUpDate",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Follow-up Date",
        cellRenderFn: (row: ConsultationRecord) => {
          if (!row.followUpDate) return "-";
          const dateStr = formatDate(new Date(row.followUpDate));
          return renderTruncatedCell(
            dateStr,
            "Follow-up Date",
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "SeenBy",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Seen By",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.doctorName || "",
            "Seen By",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (row: ConsultationRecord) => {
          // Use visitId as the primary identifier (fallback to visitHistoryId if needed)
          const recordId = row.visitHistoryId || row.visitId;

          return (
            <ActionCell
              actions={[
                {
                  label: isPatientContext ? "View" : "Edit",
                  icon: isPatientContext ? Eye : Edit,
                  onClick: () => {
                    console.log(isPatientContext ? "View clicked for record:" : "Edit clicked for record:", {
                      visitHistoryId: row.visitHistoryId,
                      visitId: row.visitId,
                      using: recordId
                    });
                    onEdit(String(recordId));
                  }
                }
              ]}
            />
          );
        }
      }
    ],
    [onEdit, onViewMore]
  );
}