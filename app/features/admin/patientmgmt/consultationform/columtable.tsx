import { useMemo } from "react";
import type { ColumnDef } from "@/features/shared/components/datatable/data-table-models";
import { Edit } from "lucide-react";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ConsultationFormStore, ConsultationRecord } from "./store";

interface UseConsultationColumnsProps {
  onEdit: (consultationId: string) => void;
  store: ConsultationFormStore;
  onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
}

export function useConsultationColumns({
  onEdit,
  store,
  onViewMore,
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
        headerRenderFn: () => "Visit Date",
        cellRenderFn: (row: ConsultationRecord) => {
          const date = new Date(row.visitDate);
          const dateStr = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
          return renderTruncatedCell(
            dateStr,
            "Visit Date",
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "consultationMode",
        headerRenderFn: () => "Type",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.consultationMode || "",
            "Consultation Type",
            row.visitId.toString(),
            18
          )
      },
      // {
      //   id: "doctorId",
      //   headerRenderFn: () => "Doctor",
      //   cellRenderFn: (row: ConsultationRecord) =>
      //     renderTruncatedCell(
      //       `Dr. ${row.doctorId}`,
      //       "Doctor",
      //       row.visitId.toString(),
      //       18
      //     )
      // },
      {
        id: "complaints",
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
        id: "diagnosis",
        headerRenderFn: () => "Diagnosis",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.diagnosis || "",
            "Diagnosis",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "followUpDate",
        headerRenderFn: () => "Follow-up Date",
        cellRenderFn: (row: ConsultationRecord) => {
          if (!row.followUpDate) return "-";
          const date = new Date(row.followUpDate);
          const dateStr = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
          return renderTruncatedCell(
            dateStr,
            "Follow-up Date",
            row.visitId.toString(),
            18
          );
        }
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
                  label: "Edit",
                  icon: Edit,
                  onClick: () => {
                    console.log("Edit clicked for record:", {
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