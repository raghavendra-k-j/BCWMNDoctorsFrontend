// import React, { useEffect, useMemo } from "react";
// import { AppError } from "@/core/error/app-error";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
// import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
// import { Observer } from "mobx-react-lite";
// import { Header } from "../header";
// import { usePatientProfileStore, PatientProfileProvider } from "./context";
// import type { PatientProfileItem } from "./store";

// export default function AppointmentsListPage() {
//   return (
//     <PatientProfileProvider>
//       <PageInner />
//     </PatientProfileProvider>
//   );
// }

// function PageInner() {
//   const store = usePatientProfileStore();

//   useEffect(() => {
//     store.loadAppointments();
//   }, [store.currentPage, store.pageSize, store.searchQuery]);

//   return (
//     <AdminFixedMain>
//       <Header />
//       <AdminDataTableContainer>
//         <VisitTable />
//       </AdminDataTableContainer>
//     </AdminFixedMain>
//   );
// }

// function VisitTable() {
//   const store = usePatientProfileStore();

//   const columns = useMemo<ColumnDef<PatientProfileItem>[]>(
//     () => [
//       { id: "visit_date", headerRenderFn: () => "Visit Date", cellRenderFn: (a) => a.visit_date },
//       { id: "weight", headerRenderFn: () => "Weight", cellRenderFn: (a) => a.weight },
//       { id: "bp", headerRenderFn: () => "BP (mmHg)", cellRenderFn: (a) => a.bp },
//       { id: "pulse", headerRenderFn: () => "Pulse (BPM)", cellRenderFn: (a) => a.pulse },
//       { id: "complaints", headerRenderFn: () => "Complaints", cellRenderFn: (a) => a.complaints },
//       { id: "risks", headerRenderFn: () => "Risks", cellRenderFn: (a) => a.risks },
//       { id: "followup", headerRenderFn: () => "Follow Up", cellRenderFn: (a) => a.followup },
//     ],
//     []
//   );

//   return (
//     <>
//       <DataTable
//         columns={columns}
//         isInit={() => store.appointmentsState.isInit}
//         isLoading={() => store.appointmentsState.isLoading}
//         isError={() => store.appointmentsState.isError}
//         isLoaded={() => store.appointmentsState.isLoaded}
//         getError={() => store.appointmentsState.error as any}
//         getData={() => store.paginatedAppointments}
//         errorRenderFn={(error) => {
//           const appError = AppError.fromAny(error);
//           return (
//             <DataTableError
//               message={appError.message}
//               description={appError.description}
//               retryOptions={{ onRetry: () => store.loadAppointments() }}
//             />
//           );
//         }}
//         emptyRenderFn={() => <DataTableEmpty description="No appointments found" />}
//       />

//       <Observer>
//         {() =>
//           store.appointmentsState.isLoaded ? (
//             <DataTableFooter
//               currentPage={store.currentPage}
//               pageSize={store.pageSize}
//               totalItems={store.totalItems}
//               onPageChange={(page) => store.changePage(page)}
//               onPageSizeChange={(size) => store.changePageSize(size)}
//             />
//           ) : null
//         }
//       </Observer>
//     </>
//   );
// }



import React from 'react';

function ancstep() {
  return (
    <div>
        kdfsmvdm
    </div>
  );
}

export default ancstep;
