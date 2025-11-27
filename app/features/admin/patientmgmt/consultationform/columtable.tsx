// // // import { useMemo } from "react";
// // // import { Edit } from "lucide-react";
// // // import { type ColumnDef } from "@/features/shared/components/datatable";
// // // import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// // // import type { ConsultationRecord } from "./store";
// // // import type { ConsultationFormStore } from "./store";

// // // interface UseConsultationColumnsProps {
// // //   onEdit: (index: number, row: ConsultationRecord) => void;
// // //   onViewMore: (data: {
// // //     title: string;
// // //     content: string;
// // //     visitNumber: string;
// // //   }) => void;
// // //   store: ConsultationFormStore;
// // // }

// // // export function useConsultationColumns({
// // //   onEdit,
// // //   onViewMore,
// // //   store
// // // }: UseConsultationColumnsProps) {

// // //   const truncateText = (text: string, maxLength: number = 19) => {
// // //     if (!text) return "";
// // //     const trimmed = text.trim();
// // //     if (trimmed.length <= maxLength) return trimmed;
// // //     return { text: trimmed.substring(0, maxLength), isTruncated: true };
// // //   };

// // //   const renderTruncatedCell = (
// // //     value: string,
// // //     columnTitle: string,
// // //     visitNumber: string,
// // //     maxLength: number = 19,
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

// // //   const columns = useMemo<ColumnDef<ConsultationRecord>[]>(
// // //     () => [
// // //       {
// // //         id: "visitNumber",
// // //         headerRenderFn: () => "Visit Number",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.visitNumber || "",
// // //             "Visit Number",
// // //             row.visitNumber || "",
// // //             19
// // //           )
// // //       },
// // //       {
// // //         id: "visitType",
// // //         headerRenderFn: () => "Visit Type",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.visitType || "",
// // //             "Visit Type",
// // //             row.visitNumber || "",
// // //             19
// // //           )
// // //       },
// // //       {
// // //         id: "seenBy",
// // //         headerRenderFn: () => "Seen By",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.seenBy || "",
// // //             "Seen By",
// // //             row.visitNumber || "",
// // //             19
// // //           )
// // //       },
// // //       {
// // //         id: "chiefComplaints",
// // //         headerRenderFn: () => "Chief Complaints",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.chiefComplaints || "",
// // //             "Chief Complaints",
// // //             row.visitNumber || "",
// // //             19
// // //           )
// // //       },
// // //       {
// // //         id: "diagnosis",
// // //         headerRenderFn: () => "Diagnosis",
// // //         cellRenderFn: (row: ConsultationRecord) =>
// // //           renderTruncatedCell(
// // //             row.diagnosis || "",
// // //             "Diagnosis",
// // //             row.visitNumber || "",
// // //             19
// // //           )
// // //       },
// // //       {
// // //         id: "followUpDate",
// // //         headerRenderFn: () => "Follow-up Date",
// // //         cellRenderFn: (row: ConsultationRecord) => {
// // //           const date = row.followUpDate;
// // //           const dateStr = date ? new Date(date).toLocaleDateString() : "-";
// // //           return renderTruncatedCell(
// // //             dateStr,
// // //             "Follow-up Date",
// // //             row.visitNumber || "",
// // //             19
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
// // //                 onClick: () => {
// // //                   const idx = store.consultations.findIndex(
// // //                     (r) => r.id === row.id
// // //                   );
// // //                   onEdit(idx >= 0 ? idx : -1, row);
// // //                 }
// // //               }
// // //             ]}
// // //           />
// // //         )
// // //       }
// // //     ],
// // //     [store, onEdit, onViewMore]
// // //   );

// // //   return columns;
// // // }





// // import { useMemo } from "react";
// // import { Edit } from "lucide-react";
// // import { type ColumnDef } from "@/features/shared/components/datatable";
// // import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// // import type { ConsultationRecord } from "./store";
// // import type { ConsultationFormStore } from "./store";

// // interface UseConsultationColumnsProps {
// //   onEdit: (index: number, row: ConsultationRecord) => void;
// //   store: ConsultationFormStore;
// // }

// // export function useConsultationColumns({
// //   onEdit,
// //   store
// // }: UseConsultationColumnsProps) {

// //   const columns = useMemo<ColumnDef<ConsultationRecord>[]>(
// //     () => [
// //       {
// //         id: "visitNumber",
// //         headerRenderFn: () => "Visit Number",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           row.visitNumber || "-"
// //       },
// //       {
// //         id: "visitType",
// //         headerRenderFn: () => "Visit Type",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           row.visitType || "-"
// //       },
// //       {
// //         id: "seenBy",
// //         headerRenderFn: () => "Seen By",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           row.seenBy || "-"
// //       },
// //       {
// //         id: "chiefComplaints",
// //         headerRenderFn: () => "Chief Complaints",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           row.chiefComplaints || "-"
// //       },
// //       {
// //         id: "diagnosis",
// //         headerRenderFn: () => "Diagnosis",
// //         cellRenderFn: (row: ConsultationRecord) =>
// //           row.diagnosis || "-"
// //       },
// //       {
// //         id: "followUpDate",
// //         headerRenderFn: () => "Follow-up Date",
// //         cellRenderFn: (row: ConsultationRecord) => {
// //           return row.followUpDate
// //             ? new Date(row.followUpDate).toLocaleDateString()
// //             : "-";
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
// //                 onClick: () => {
// //                   const idx = store.consultations.findIndex(
// //                     (r) => r.id === row.id
// //                   );
// //                   onEdit(idx >= 0 ? idx : -1, row);
// //                 }
// //               }
// //             ]}
// //           />
// //         )
// //       }
// //     ],
// //     [store, onEdit]
// //   );

// //   return columns;
// // }
// import { useMemo } from "react";
// import { Edit } from "lucide-react";
// import { type ColumnDef } from "@/features/shared/components/datatable";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import type { ConsultationRecord } from "./store";
// import type { ConsultationFormStore } from "./store";

// interface UseConsultationColumnsProps {
//   onEdit: (consultationId: string) => void;
//   store: ConsultationFormStore;
// }

// export function useConsultationColumns({
//   onEdit,
//   store
// }: UseConsultationColumnsProps) {

//   const columns = useMemo<ColumnDef<ConsultationRecord>[]>(
//     () => [
//       {
//         id: "visitNumber",
//         headerRenderFn: () => "Visit Number",
//         cellRenderFn: (row: ConsultationRecord) =>
//           row.visitNumber || "-"
//       },
//       {
//         id: "visitType",
//         headerRenderFn: () => "Visit Type",
//         cellRenderFn: (row: ConsultationRecord) =>
//           row.visitType || "-"
//       },
//       {
//         id: "seenBy",
//         headerRenderFn: () => "Seen By",
//         cellRenderFn: (row: ConsultationRecord) =>
//           row.seenBy || "-"
//       },
//       {
//         id: "chiefComplaints",
//         headerRenderFn: () => "Chief Complaints",
//         cellRenderFn: (row: ConsultationRecord) =>
//           row.chiefComplaints || "-"
//       },
//       {
//         id: "diagnosis",
//         headerRenderFn: () => "Diagnosis",
//         cellRenderFn: (row: ConsultationRecord) =>
//           row.diagnosis || "-"
//       },
//       {
//         id: "followUpDate",
//         headerRenderFn: () => "Follow-up Date",
//         cellRenderFn: (row: ConsultationRecord) => {
//           return row.followUpDate
//             ? new Date(row.followUpDate).toLocaleDateString()
//             : "-";
//         }
//       },
//       {
//         id: "actions",
//         headerRenderFn: () => "Actions",
//         cellRenderFn: (row: ConsultationRecord) => (
//           <ActionCell
//             actions={[
//               {
//                 label: "Edit",
//                 icon: Edit,
//                 onClick: () => onEdit(row.id)
//               }
//             ]}
//           />
//         )
//       }
//     ],
//     [onEdit]
//   );

//   return columns;
// }
import { useMemo } from "react";
import { Edit } from "lucide-react";
import { type ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ConsultationRecord } from "./store";
import type { ConsultationFormStore } from "./store";

interface UseConsultationColumnsProps {
  onEdit: (consultationId: string) => void;
  store: ConsultationFormStore;
  onViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
}

export function useConsultationColumns({
  onEdit,
  store,
  onViewMore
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

  const columns = useMemo<ColumnDef<ConsultationRecord>[]>(
    () => [
      {
        id: "visitNumber",
        headerRenderFn: () => "Visit Number",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitNumber || "",
            "Visit Number",
            row.visitNumber || row.id,
            18
          )
      },
      {
        id: "visitType",
        headerRenderFn: () => "Visit Type",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.visitType || "",
            "Visit Type",
            row.visitNumber || row.id,
            18
          )
      },
      {
        id: "seenBy",
        headerRenderFn: () => "Seen By",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.seenBy || "",
            "Seen By",
            row.visitNumber || row.id,
            18
          )
      },
      {
        id: "chiefComplaints",
        headerRenderFn: () => "Chief Complaints",
        cellRenderFn: (row: ConsultationRecord) =>
          renderTruncatedCell(
            row.chiefComplaints || "",
            "Chief Complaints",
            row.visitNumber || row.id,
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
            row.visitNumber || row.id,
            18
          )
      },
      {
        id: "followUpDate",
        headerRenderFn: () => "Follow-up Date",
        cellRenderFn: (row: ConsultationRecord) => {
          const dateStr = row.followUpDate
            ? new Date(row.followUpDate).toLocaleDateString()
            : "-";
          return renderTruncatedCell(
            dateStr,
            "Follow-up Date",
            row.visitNumber || row.id,
            18
          );
        }
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (row: ConsultationRecord) => (
          <ActionCell
            actions={[
              {
                label: "Edit",
                icon: Edit,
                onClick: () => onEdit(row.id)
              }
            ]}
          />
        )
      }
    ],
    [onEdit, onViewMore]
  );

  return columns;
}