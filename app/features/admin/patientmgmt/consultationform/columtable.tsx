// // // // import { useMemo } from "react";
// // // // import { Edit } from "lucide-react";
// // // // import { type ColumnDef } from "@/features/shared/components/datatable";
// // // // import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// // // // import type { ConsultationRecord } from "./store";
// // // // import type { ConsultationFormStore } from "./store";

// // // // interface UseConsultationColumnsProps {
// // // //   onEdit: (consultationId: string) => void;
// // // //   store: ConsultationFormStore;
// // // //   onViewMore: (data: {
// // // //     title: string;
// // // //     content: string;
// // // //     visitNumber: string;
// // // //   }) => void;
// // // // }

// // // // export function useConsultationColumns({
// // // //   onEdit,
// // // //   store,
// // // //   onViewMore
// // // // }: UseConsultationColumnsProps) {

// // // //   const truncateText = (text: string, maxLength: number = 18) => {
// // // //     if (!text) return "";
// // // //     const trimmed = text.trim();
// // // //     if (trimmed.length <= maxLength) return trimmed;
// // // //     return { text: trimmed.substring(0, maxLength), isTruncated: true };
// // // //   };

// // // //   const renderTruncatedCell = (
// // // //     value: string,
// // // //     columnTitle: string,
// // // //     visitNumber: string,
// // // //     maxLength: number = 18,
// // // //     emptyText: string = "-"
// // // //   ) => {
// // // //     const truncated = truncateText(value, maxLength);

// // // //     if (typeof truncated === "string") {
// // // //       return truncated || emptyText;
// // // //     }

// // // //     return (
// // // //       <span>
// // // //         {truncated.text}
// // // //         <span
// // // //           className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
// // // //           onClick={(e) => {
// // // //             e.stopPropagation();
// // // //             onViewMore({
// // // //               title: columnTitle,
// // // //               content: value || emptyText,
// // // //               visitNumber
// // // //             });
// // // //           }}
// // // //         >
// // // //           ...
// // // //         </span>
// // // //       </span>
// // // //     );
// // // //   };

// // // //   const columns = useMemo<ColumnDef<ConsultationRecord>[]>(
// // // //     () => [
// // // //       {
// // // //         id: "visitNumber",
// // // //         headerRenderFn: () => "Visit Number",
// // // //         cellRenderFn: (row: ConsultationRecord) =>
// // // //           renderTruncatedCell(
// // // //             row.visitNumber || "",
// // // //             "Visit Number",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           )
// // // //       },
// // // //       {
// // // //         id: "visitType",
// // // //         headerRenderFn: () => "Visit Type",
// // // //         cellRenderFn: (row: ConsultationRecord) =>
// // // //           renderTruncatedCell(
// // // //             row.visitType || "",
// // // //             "Visit Type",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           )
// // // //       },
// // // //       {
// // // //         id: "seenBy",
// // // //         headerRenderFn: () => "Seen By",
// // // //         cellRenderFn: (row: ConsultationRecord) =>
// // // //           renderTruncatedCell(
// // // //             row.seenBy || "",
// // // //             "Seen By",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           )
// // // //       },
// // // //       {
// // // //         id: "chiefComplaints",
// // // //         headerRenderFn: () => "Chief Complaints",
// // // //         cellRenderFn: (row: ConsultationRecord) =>
// // // //           renderTruncatedCell(
// // // //             row.chiefComplaints || "",
// // // //             "Chief Complaints",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           )
// // // //       },
// // // //       {
// // // //         id: "diagnosis",
// // // //         headerRenderFn: () => "Diagnosis",
// // // //         cellRenderFn: (row: ConsultationRecord) =>
// // // //           renderTruncatedCell(
// // // //             row.diagnosis || "",
// // // //             "Diagnosis",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           )
// // // //       },
// // // //       {
// // // //         id: "followUpDate",
// // // //         headerRenderFn: () => "Follow-up Date",
// // // //         cellRenderFn: (row: ConsultationRecord) => {
// // // //           const dateStr = row.followUpDate
// // // //             ? new Date(row.followUpDate).toLocaleDateString()
// // // //             : "-";
// // // //           return renderTruncatedCell(
// // // //             dateStr,
// // // //             "Follow-up Date",
// // // //             row.visitNumber || row.id,
// // // //             18
// // // //           );
// // // //         }
// // // //       },
// // // //       {
// // // //         id: "actions",
// // // //         headerRenderFn: () => "Actions",
// // // //         cellRenderFn: (row: ConsultationRecord) => (
// // // //           <ActionCell
// // // //             actions={[
// // // //               {
// // // //                 label: "Edit",
// // // //                 icon: Edit,
// // // //                 onClick: () => onEdit(row.id)
// // // //               }
// // // //             ]}
// // // //           />
// // // //         )
// // // //       }
// // // //     ],
// // // //     [onEdit, onViewMore]
// // // //   );

// // // //   return columns;
// // // // }
// // // // columtable.tsx - Update your useConsultationColumns hook

// // // import { useMemo } from "react";
// // // import type { ColumnDef } from "@/features/shared/components/datatable/data-table-models";
// // // import { Edit } from "lucide-react";
// // // import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// // // import type { ConsultationFormStore, ConsultationRecord } from "./store";

// // // interface UseConsultationColumnsProps {
// // //   onEdit: (consultationId: string) => void;
// // //   store: ConsultationFormStore;
// // //   onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
// // // }

// // // export function useConsultationColumns({
// // //   onEdit,
// // //   store,
// // //   onViewMore,
// // // }: UseConsultationColumnsProps) {
  
// // //   const truncateText = (text: string, maxLength: number = 18) => {
// // //     if (!text) return "";
// // //     const trimmed = text.trim();
// // //     if (trimmed.length <= maxLength) return trimmed;
// // //     return { text: trimmed.substring(0, maxLength), isTruncated: true };
// // //   };

// // //   const renderTruncatedCell = (
// // //     value: string,
// // //     columnTitle: string,
// // //     visitNumber: string,
// // //     maxLength: number = 18,
// // //     emptyText: string = "-"
// // //   ) => {
// // //     const truncated = truncateText(value, maxLength);

// // //     if (typeof truncated === "string") {
// // //       return truncated || emptyText;
// // //     }

// // //     return (
// // //       <span>
// // //         {truncated.text}
// // //         <span
// // //           className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
// // //           onClick={(e) => {
// // //             e.stopPropagation();
// // //             onViewMore({
// // //               title: columnTitle,
// // //               content: value || emptyText,
// // //               visitNumber
// // //             });
// // //           }}
// // //         >
// // //           ...
// // //         </span>
// // //       </span>
// // //     );
// // //   };

// // //   return useMemo<ColumnDef<ConsultationRecord>[]>(
// // //     () => [
// // //       {
// // //         id: "visitId",
// // //         headerRenderFn: () => "Visit Number",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             `V-${row.visitId}`,
// // //             "Visit Number",
// // //             row.visitId.toString(),
// // //             18
// // //           )
// // //       },
// // //       {
// // //         id: "visitDate",
// // //         headerRenderFn: () => "Visit Date",
// // //         cellRenderFn: (row: ConsultationRecord) => {
// // //           const date = new Date(row.visitDate);
// // //           const dateStr = date.toLocaleDateString('en-US', {
// // //             year: 'numeric',
// // //             month: 'short',
// // //             day: 'numeric'
// // //           });
// // //           return renderTruncatedCell(
// // //             dateStr,
// // //             "Visit Date",
// // //             row.visitId.toString(),
// // //             18
// // //           );
// // //         }
// // //       },
// // //       {
// // //         id: "consultationMode",
// // //         headerRenderFn: () => "Type",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.consultationMode || "",
// // //             "Consultation Type",
// // //             row.visitId.toString(),
// // //             18
// // //           )
// // //       },
// // //       {
// // //         id: "doctorId",
// // //         headerRenderFn: () => "Doctor",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             `Dr. ${row.doctorId}`,
// // //             "Doctor",
// // //             row.visitId.toString(),
// // //             18
// // //           )
// // //       },
// // //       {
// // //         id: "complaints",
// // //         headerRenderFn: () => "Chief Complaints",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.complaints || "",
// // //             "Chief Complaints",
// // //             row.visitId.toString(),
// // //             18
// // //           )
// // //       },
// // //       {
// // //         id: "diagnosis",
// // //         headerRenderFn: () => "Diagnosis",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.diagnosis || "",
// // //             "Diagnosis",
// // //             row.visitId.toString(),
// // //             18
// // //           )
// // //       },
// // //       {
// // //         id: "followUpDate",
// // //         headerRenderFn: () => "Follow-up Date",
// // //         cellRenderFn: (row: ConsultationRecord) => {
// // //           if (!row.followUpDate) return "-";
// // //           const date = new Date(row.followUpDate);
// // //           const dateStr = date.toLocaleDateString('en-US', {
// // //             year: 'numeric',
// // //             month: 'short',
// // //             day: 'numeric'
// // //           });
// // //           return renderTruncatedCell(
// // //             dateStr,
// // //             "Follow-up Date",
// // //             row.visitId.toString(),
// // //             18
// // //           );
// // //         }
// // //       },
// // //       {
// // //         id: "actions",
// // //         headerRenderFn: () => "Actions",
// // //         cellRenderFn: (row: ConsultationRecord) => (
// // //           <ActionCell
// // //             actions={[
// // //               {
// // //                 label: "Edit",
// // //                 icon: Edit,
// // //                 onClick: () => onEdit(row.visitHistoryId.toString())
// // //               }
// // //             ]}
// // //           />
// // //         )
// // //       }
// // //     ],
// // //     [onEdit, onViewMore]
// // //   );
// // // }
// // // Fixed columtable.tsx - Pass visitHistoryId correctly
// // import { useMemo } from "react";
// // import type { ColumnDef } from "@/features/shared/components/datatable/data-table-models";
// // import { Edit } from "lucide-react";
// // import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// // import type { ConsultationFormStore, ConsultationRecord } from "./store";

// // interface UseConsultationColumnsProps {
// //   onEdit: (consultationId: string) => void;
// //   store: ConsultationFormStore;
// //   onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
// // }

// // export function useConsultationColumns({
// //   onEdit,
// //   store,
// //   onViewMore,
// // }: UseConsultationColumnsProps) {
  
// //   const truncateText = (text: string, maxLength: number = 18) => {
// //     if (!text) return "";
// //     const trimmed = text.trim();
// //     if (trimmed.length <= maxLength) return trimmed;
// //     return { text: trimmed.substring(0, maxLength), isTruncated: true };
// //   };

// //   const renderTruncatedCell = (
// //     value: string,
// //     columnTitle: string,
// //     visitNumber: string,
// //     maxLength: number = 18,
// //     emptyText: string = "-"
// //   ) => {
// //     const truncated = truncateText(value, maxLength);

// //     if (typeof truncated === "string") {
// //       return truncated || emptyText;
// //     }

// //     return (
// //       <span>
// //         {truncated.text}
// //         <span
// //           className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
// //           onClick={(e) => {
// //             e.stopPropagation();
// //             onViewMore({
// //               title: columnTitle,
// //               content: value || emptyText,
// //               visitNumber
// //             });
// //           }}
// //         >
// //           ...
// //         </span>
// //       </span>
// //     );
// //   };

// //   return useMemo<ColumnDef<ConsultationRecord>[]>(
// //     () => [
// //       {
// //         id: "visitId",
// //         headerRenderFn: () => "Visit Number",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           renderTruncatedCell(
// //             `V-${row.visitId}`,
// //             "Visit Number",
// //             row.visitId.toString(),
// //             18
// //           )
// //       },
// //       {
// //         id: "visitDate",
// //         headerRenderFn: () => "Visit Date",
// //         cellRenderFn: (row: ConsultationRecord) => {
// //           const date = new Date(row.visitDate);
// //           const dateStr = date.toLocaleDateString('en-US', {
// //             year: 'numeric',
// //             month: 'short',
// //             day: 'numeric'
// //           });
// //           return renderTruncatedCell(
// //             dateStr,
// //             "Visit Date",
// //             row.visitId.toString(),
// //             18
// //           );
// //         }
// //       },
// //       {
// //         id: "consultationMode",
// //         headerRenderFn: () => "Type",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           renderTruncatedCell(
// //             row.consultationMode || "",
// //             "Consultation Type",
// //             row.visitId.toString(),
// //             18
// //           )
// //       },
// //       {
// //         id: "doctorId",
// //         headerRenderFn: () => "Doctor",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           renderTruncatedCell(
// //             `Dr. ${row.doctorId}`,
// //             "Doctor",
// //             row.visitId.toString(),
// //             18
// //           )
// //       },
// //       {
// //         id: "complaints",
// //         headerRenderFn: () => "Chief Complaints",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           renderTruncatedCell(
// //             row.complaints || "",
// //             "Chief Complaints",
// //             row.visitId.toString(),
// //             18
// //           )
// //       },
// //       {
// //         id: "diagnosis",
// //         headerRenderFn: () => "Diagnosis",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           renderTruncatedCell(
// //             row.diagnosis || "",
// //             "Diagnosis",
// //             row.visitId.toString(),
// //             18
// //           )
// //       },
// //       {
// //         id: "followUpDate",
// //         headerRenderFn: () => "Follow-up Date",
// //         cellRenderFn: (row: ConsultationRecord) => {
// //           if (!row.followUpDate) return "-";
// //           const date = new Date(row.followUpDate);
// //           const dateStr = date.toLocaleDateString('en-US', {
// //             year: 'numeric',
// //             month: 'short',
// //             day: 'numeric'
// //           });
// //           return renderTruncatedCell(
// //             dateStr,
// //             "Follow-up Date",
// //             row.visitId.toString(),
// //             18
// //           );
// //         }
// //       },
// //       {
// //         id: "actions",
// //         headerRenderFn: () => "Actions",
// //         cellRenderFn: (row: ConsultationRecord) => (
// //           <ActionCell
// //             actions={[
// //               {
// //                 label: "Edit",
// //                 icon: Edit,
// //                 // FIXED: Pass visitHistoryId as a composite key with patientId and visitId
// //                 onClick: () => onEdit(`${row.visitHistoryId}`)
// //               }
// //             ]}
// //           />
// //         )
// //       }
// //     ],
// //     [onEdit, onViewMore]
// //   );
// // }
// // ============================================
// // COMPLETE FIX for columtable.tsx
// // ============================================
// // Replace your entire useConsultationColumns function with this:

// import { useMemo } from "react";
// import type { ColumnDef } from "@/features/shared/components/datatable/data-table-models";
// import { Edit } from "lucide-react";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import type { ConsultationFormStore, ConsultationRecord } from "./store";

// interface UseConsultationColumnsProps {
//   onEdit: (consultationId: string) => void;
//   store: ConsultationFormStore;
//   onViewMore: (data: { title: string; content: string; visitNumber: string }) => void;
// }

// export function useConsultationColumns({
//   onEdit,
//   store,
//   onViewMore,
// }: UseConsultationColumnsProps) {
  
//   const truncateText = (text: string, maxLength: number = 18) => {
//     if (!text) return "";
//     const trimmed = text.trim();
//     if (trimmed.length <= maxLength) return trimmed;
//     return { text: trimmed.substring(0, maxLength), isTruncated: true };
//   };

//   const renderTruncatedCell = (
//     value: string,
//     columnTitle: string,
//     visitNumber: string,
//     maxLength: number = 18,
//     emptyText: string = "-"
//   ) => {
//     const truncated = truncateText(value, maxLength);

//     if (typeof truncated === "string") {
//       return truncated || emptyText;
//     }

//     return (
//       <span>
//         {truncated.text}
//         <span
//           className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
//           onClick={(e) => {
//             e.stopPropagation();
//             onViewMore({
//               title: columnTitle,
//               content: value || emptyText,
//               visitNumber
//             });
//           }}
//         >
//           ...
//         </span>
//       </span>
//     );
//   };

//   return useMemo<ColumnDef<ConsultationRecord>[]>(
//     () => [
//       {
//         id: "visitId",
//         headerRenderFn: () => "Visit Number",
//         cellRenderFn: (row: ConsultationRecord) =>
//           renderTruncatedCell(
//             `V-${row.visitId}`,
//             "Visit Number",
//             row.visitId.toString(),
//             18
//           )
//       },
//       {
//         id: "visitDate",
//         headerRenderFn: () => "Visit Date",
//         cellRenderFn: (row: ConsultationRecord) => {
//           const date = new Date(row.visitDate);
//           const dateStr = date.toLocaleDateString('en-US', {
//             year: 'numeric',
//             month: 'short',
//             day: 'numeric'
//           });
//           return renderTruncatedCell(
//             dateStr,
//             "Visit Date",
//             row.visitId.toString(),
//             18
//           );
//         }
//       },
//       {
//         id: "consultationMode",
//         headerRenderFn: () => "Type",
//         cellRenderFn: (row: ConsultationRecord) =>
//           renderTruncatedCell(
//             row.consultationMode || "",
//             "Consultation Type",
//             row.visitId.toString(),
//             18
//           )
//       },
//       {
//         id: "doctorId",
//         headerRenderFn: () => "Doctor",
//         cellRenderFn: (row: ConsultationRecord) =>
//           renderTruncatedCell(
//             `Dr. ${row.doctorId}`,
//             "Doctor",
//             row.visitId.toString(),
//             18
//           )
//       },
//       {
//         id: "complaints",
//         headerRenderFn: () => "Chief Complaints",
//         cellRenderFn: (row: ConsultationRecord) =>
//           renderTruncatedCell(
//             row.complaints || "",
//             "Chief Complaints",
//             row.visitId.toString(),
//             18
//           )
//       },
//       {
//         id: "diagnosis",
//         headerRenderFn: () => "Diagnosis",
//         cellRenderFn: (row: ConsultationRecord) =>
//           renderTruncatedCell(
//             row.diagnosis || "",
//             "Diagnosis",
//             row.visitId.toString(),
//             18
//           )
//       },
//       {
//         id: "followUpDate",
//         headerRenderFn: () => "Follow-up Date",
//         cellRenderFn: (row: ConsultationRecord) => {
//           if (!row.followUpDate) return "-";
//           const date = new Date(row.followUpDate);
//           const dateStr = date.toLocaleDateString('en-US', {
//             year: 'numeric',
//             month: 'short',
//             day: 'numeric'
//           });
//           return renderTruncatedCell(
//             dateStr,
//             "Follow-up Date",
//             row.visitId.toString(),
//             18
//           );
//         }
//       },
//       {
//         id: "actions",
//         headerRenderFn: () => "Actions",
//         cellRenderFn: (row: ConsultationRecord) => {
//           // Log the entire row to see what fields exist
//           console.log("Row data in actions column:", row);
//           console.log("Row visitHistoryId:", row.visitHistoryId);
//           console.log("Row visitId:", row.visitId);
          
//           // Try to get the ID - prefer visitHistoryId, fallback to visitId
//           const recordId = row.visitHistoryId || row.visitId;
          
//           if (!recordId) {
//             console.error("No valid ID found for row:", row);
//           }
          
//           return (
//             <ActionCell
//               actions={[
//                 {
//                   label: "Edit",
//                   icon: Edit,
//                   onClick: () => {
//                     console.log("=== Edit button clicked ===");
//                     console.log("Using recordId:", recordId);
//                     console.log("Row visitHistoryId:", row.visitHistoryId);
//                     console.log("Row visitId:", row.visitId);
                    
//                     if (recordId) {
//                       onEdit(String(recordId));
//                     } else {
//                       console.error("Cannot edit: no valid ID");
//                     }
//                   }
//                 }
//               ]}
//             />
//           );
//         }
//       }
//     ],
//     [onEdit, onViewMore]
//   );
// }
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
            `V-${row.visitId}`,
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
      {
        id: "doctorId",
        headerRenderFn: () => "Doctor",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            `Dr. ${row.doctorId}`,
            "Doctor",
            row.visitId.toString(),
            18
          )
      },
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