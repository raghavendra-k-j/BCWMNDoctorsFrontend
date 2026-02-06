import { useMemo } from "react";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { Edit, Eye, Printer } from "lucide-react";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ConsultationFormStore, ConsultationRecord } from "./store";
import { formatDate } from "@/core/utils/date-fmt";
import { Checkbox } from "@/ui/components/checkbox";
import { Observer } from "mobx-react-lite";
import { useSessionStore } from "@/features/session/context";
import { generateVisitPrintHTML } from "@/features/admin/patientmgmt/gynac/print/multipleprint";
import dayjs from "dayjs";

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

  const handlePatientPrint = async (visitId: number) => {
    const patientId = sessionStore.patientUser?.userId || store.currentPatientId;
    if (!patientId) return;

    // Load fresh detail to ensure all meds/investigations are present
    // Assuming store is PatientConsultationStore in patient context
    if (typeof store.loadConsultationDetail === 'function') {
      await store.loadConsultationDetail(patientId, visitId);
    }

    const record = store.selectedConsultation;
    if (!record) return;

    // Map to structure expected by generateVisitPrintHTML
    const mappedVisit = {
      visitHeaderEntity: {
        visitId: record.visitId,
        visitDate: record.visitDate,
        doctorName: record.doctorName,
        consultationMode: record.visitCategory,
        advice: record.planOfManagement,
        followUpDate: record.followUpDate,
        followUpInstruction: "",
        seenBy: record.doctorName
      },
      gynaecologyEntity: {
        presentComplaints: record.complaints
      },
      prescriptionDetailsEntities: record.prescriptions,
      investigationHistoryEntity: record.investigations?.map((i: any) => ({
        test: i.testName || i.test,
        scans: i.scanName || i.scans
      })) || []
    };

    const patientDetails = {
      name: sessionStore.patientUser?.fullName || "Patient",
      age: "",
      dob: "",
      bloodGroup: ""
    };

    const html = generateVisitPrintHTML(
      [mappedVisit as any],
      patientDetails as any,
      dayjs().format('DD/MM/YYYY HH:mm'),
      dayjs().format('DD MMMM YYYY'),
      sessionStore.patientUser?.fullName || "System",
      "/logo.png"
    );

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    }
  };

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
        headerRenderFn: () => "Visit Date & Time",
        cellRenderFn: (row: ConsultationRecord) => {
          if (!row.visitDate) return "-";

          const date = new Date(row.visitDate);

          const dateStr = formatDate(date);
          const timeStr = date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          const dateTimeStr = `${dateStr} ${timeStr}`;

          return renderTruncatedCell(
            dateTimeStr,
            "Visit Date & Time",
            row.visitId.toString(),
            24
          );
        },
      },

      // {
      //   id: "visitDate",
      //   width: { kind: "flex", min: 160 },
      //   headerRenderFn: () => "Visit Date",
      //   cellRenderFn: (row: ConsultationRecord) => {
      //     const dateStr = formatDate(new Date(row.visitDate));
      //     return renderTruncatedCell(
      //       dateStr,
      //       "Visit Date",
      //       row.visitId.toString(),
      //       18
      //     );
      //   }
      // },
      // {
      //   id: "visitTime",
      //   width: { kind: "flex", min: 160 },
      //   headerRenderFn: () => "Time",
      //   cellRenderFn: (row: ConsultationRecord) => {
      //     const timeStr = row.visitDate
      //       ? new Date(row.visitDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      //       : "-";
      //     return renderTruncatedCell(
      //       timeStr,
      //       "Time",
      //       row.visitId.toString(),
      //       18
      //     );
      //   }
      // },
      {
        id: "visitCategory",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Visit Category",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitCategory || "",
            "Consultation Type",
            row.visitId.toString(),
            18
          )
      },
      {
        id: "status",
        width: { kind: "flex", min: 200 },
        headerRenderFn: () => "Status",
        cellRenderFn: (row: ConsultationRecord) => {
          const dummyVisits = [
            { category: "ANC", statusDisplay: "GA :-13 W 6 D" },
            { category: "ANC", statusDisplay: "  GA :-12 W 1 D" },
            { category: "PNC", statusDisplay: " 4 Days from Delivery" },
          ];
          // Use visitId to pick a dummy status consistently
          const dummy = dummyVisits[(row.visitId || 0) % dummyVisits.length];
          const display = `${dummy.category} - ${dummy.statusDisplay}`;

          return renderTruncatedCell(
            display,
            "Status",
            row.visitId.toString(),
            18
          );
        }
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
        id: "labs",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Labs",
        cellRenderFn: (row: ConsultationRecord) => {
          const dummyLabs = ["CBC, Lipid Profile", "HbA1c, Keytone", "Liver Function Test", "-"];
          const dummy = dummyLabs[(row.visitId || 0) % dummyLabs.length];
          return renderTruncatedCell(
            dummy,
            "Labs",
            row.visitId.toString(),
            18
          );
        }
      },
      {
        id: "scans",
        width: { kind: "flex", min: 160 },
        headerRenderFn: () => "Scans",
        cellRenderFn: (row: ConsultationRecord) => {
          const dummyScans = ["USG Abdomen", "SG Obstetric", "Growth Scan", "-"];
          const dummy = dummyScans[(row.visitId || 0) % dummyScans.length];
          return renderTruncatedCell(
            dummy,
            "Scans",
            row.visitId.toString(),
            18
          );
        }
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
        cellRenderFn: (row: ConsultationRecord) => {
          // Show row's doctor name, or fallback to current logged-in user if NOT patient context
          const fallback = !isPatientContext ? store.sessionStore?.adminUser?.fullName : "";
          const displayDoctor = row.doctorName || fallback || "";

          return renderTruncatedCell(
            displayDoctor,
            "Seen By",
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
                  label: isPatientContext ? "View" : "Edit",
                  icon: isPatientContext ? Eye : Edit,
                  onClick: () => {
                    // For patient context, onEdit is mapped to handleViewDetail
                    onEdit(String(recordId));
                  }
                },
                ...((onPrint || isPatientContext) && row.visitId ? [{
                  label: "Print",
                  icon: Printer,
                  onClick: () => {
                    if (isPatientContext) {
                      handlePatientPrint(row.visitId!);
                    } else if (onPrint) {
                      onPrint(row.visitId!);
                    }
                  }
                }] : [])
              ]}
            />
          );
        }
      }
    ],
    [onEdit, onViewMore, onPrint, isPatientContext]
  );
}