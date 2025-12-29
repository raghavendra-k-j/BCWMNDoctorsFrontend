// import React, { useState, useRef, useEffect } from "react";
// import { Observer } from "mobx-react-lite";
// import { FileText, Eye, Calendar, Pill, TestTube } from "lucide-react";

// // Import components
// import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//   AdminPageHeaderBar,
//   AdminTitleGroup,
//   AdminActionsGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
// import { SearchInput } from "@/ui/components/search-input";
// import { Button } from "@/ui/components/button";
// import { Input } from "@/ui/components/input";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/ui/components/dialog";
// import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
// import { Filter } from "lucide-react";

// // Import store
// import { PatientConsultationStore } from "./store";
// import type { ConsultationRecord } from "./model";
// import { toAppError } from "@/core/error/app-error-factory";
// import { formatDate } from "@/core/utils/date-fmt";
// import type { ColumnDef } from "@/features/shared/components/datatable";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import { cn } from "@/ui/utils/cn";
// import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
// import { FormDataItem } from "@/features/shared/components/form/form-data-item";

// import { useSessionStore } from "@/features/session/context";



// export default function PatientConsultationPage() {
//   const sessionStore = useSessionStore();
//   // Ensure patientId is a number as expected by the service
//   const patientId = Number(sessionStore.patientUser.id);
 

  
//   const storeRef = useRef<PatientConsultationStore | null>(null);
//   const [viewMoreData, setViewMoreData] = useState<{
//     title: string;
//     content: string;
//     visitNumber: string;
//   } | null>(null);

//   if (!storeRef.current) {
//     storeRef.current = new PatientConsultationStore();
//   }

//   const store = storeRef.current;

//   useEffect(() => {
//     if (store.loadState.isInit && patientId) {
//       store.loadConsultations(patientId);
//     }
//   }, [patientId]);

//   const handleViewMore = (data: {
//     title: string;
//     content: string;
//     visitNumber: string;
//   }) => {
//     setViewMoreData(data);
//   };

//   const handleRetry = () => {
//     if (patientId) {
//       store.loadConsultations(patientId);
//     }
//   };

//   const handleViewDetail = async (visitId: number) => {
//     if (patientId) {
//       await store.viewConsultation(patientId, visitId);
//       store.enterDetailMode(visitId);
//     }
//   };

//   const handleBackToList = () => {
//     store.exitDetailMode();
//   };

//   return (
//     <AdminFixedMain>
//       <Observer>
//         {() => (
//           <>
//             {store.isListMode && (
//               <>
//                 <AdminPageHeaderBar>
//                   <AdminTitleGroup>
//                     <AdminPageCrumb 
//                       title="My Visit History" 
//                       variant="active" 
//                       icon={FileText} 
//                     />
//                   </AdminTitleGroup>

//                   <AdminActionsGroup className="flex-1 justify-end">
//                     <SearchInput
//                       className="w-full max-w-sm"
//                       placeholder="Search consultations..."
//                       onTextChanged={(text) => store.changeSearchQuery(text)}
//                     />
//                     <FilterPopover store={store} />
//                   </AdminActionsGroup>
//                 </AdminPageHeaderBar>

//                 <AdminScrollableContainer>
//                   <Observer>
//                     {() =>
//                       store.loadState.isLoading ? (
//                         <div className="flex justify-center items-center h-64">
//                           <p className="text-slate-500">Loading your consultation history...</p>
//                         </div>
//                       ) : (
//                         <ConsultationTableContent 
//                           store={store}
//                           handleRetry={handleRetry}
//                           handleViewMore={handleViewMore}
//                           handleViewDetail={handleViewDetail}
//                         />
//                       )
//                     }
//                   </Observer>
//                 </AdminScrollableContainer>
//               </>
//             )}

//             {store.isDetailMode && (
//               <>
//                 <AdminPageHeaderBar>
//                   <AdminTitleGroup>
//                     <AdminPageCrumb 
//                       title="My Visit History" 
//                       variant="inactive"
//                       icon={FileText}
//                       onClick={handleBackToList}
//                     />
//                     <span className="text-slate-400 mx-2">/</span>
//                     <AdminPageCrumb 
//                       title={`Visit (${store.currentVisitId})`}
//                       variant="active" 
//                       icon={Eye} 
//                     />
//                     {store.selectedConsultation && (
//                       <div className="hidden md:flex items-center text-sm text-muted-foreground ml-6 gap-6">
//                         <span className="flex items-center gap-2">
//                           <span>Seen by:</span>
//                           <span className="font-medium text-foreground">{store.selectedConsultation.doctorName || '-'}</span>
//                         </span>
//                         <span className="flex items-center gap-2">
//                           <span>Visit Date:</span>
//                           <span className="font-medium text-foreground">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
//                         </span>
//                       </div>
//                     )}
//                   </AdminTitleGroup>
//                 </AdminPageHeaderBar>

//                 <AdminScrollableContainer>
//                   <ConsultationDetailContent store={store} />
//                 </AdminScrollableContainer>
//               </>
//             )}
//           </>
//         )}
//       </Observer>

//       {/* View More Dialog */}
//       <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
//         <DialogContent className="max-w-2xl">
//           <DialogHeader>
//             <DialogTitle>
//               {viewMoreData?.title}
//               {viewMoreData?.visitNumber && (
//                 <span className="text-sm text-muted-foreground ml-2">
//                   (Visit ({viewMoreData.visitNumber}))
//                 </span>
//               )}
//             </DialogTitle>
//           </DialogHeader>
//           <div className="mt-4 p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
//             <p className="whitespace-pre-wrap">{viewMoreData?.content}</p>
//           </div>
//           <div className="flex justify-end mt-4">
//             <Button
//               variant="outline"
//               onClick={() => setViewMoreData(null)}
//             >
//               Close
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </AdminFixedMain>
//   );
// }

// // Filter Popover Component
// function FilterPopover({ store }: { store: PatientConsultationStore }) {
//   const [open, setOpen] = useState(false);
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");

//   useEffect(() => {
//     if (open) {
//       setFromDate(store.fromDate || "");
//       setToDate(store.toDate || "");
//     }
//   }, [open]);

//   const apply = () => {
//     store.setDateFilters(fromDate, toDate);
//     setOpen(false);
//   };

//   const clear = () => {
//     setFromDate("");
//     setToDate("");
//     store.setDateFilters("", "");
//     setOpen(false);
//   };

//   return (
//     <Popover open={open} onOpenChange={setOpen}>
//       <PopoverTrigger asChild>
//         <Button variant="outline" className="flex items-center gap-2">
//           <Filter size={16} /> Filters
//         </Button>
//       </PopoverTrigger>

//       <PopoverContent className="w-80 p-4 space-y-6">
//         <div>
//           <h3 className="text-sm font-semibold mb-2">Date Range</h3>
//           <div className="grid grid-cols-2 gap-3">
//             <Input 
//               type="date" 
//               value={fromDate} 
//               onChange={(e) => setFromDate(e.target.value)} 
//             />
//             <Input 
//               type="date" 
//               value={toDate} 
//               onChange={(e) => setToDate(e.target.value)} 
//             />
//           </div>
//         </div>

//         <div className="flex justify-between border-t pt-3">
//           <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>
//           <Button size="sm" onClick={apply}>Apply</Button>
//         </div>
//       </PopoverContent>
//     </Popover>
//   );
// }

// // Table Component
// function ConsultationTableContent({ 
//   store,
//   handleRetry,
//   handleViewMore,
//   handleViewDetail
// }: {
//   store: PatientConsultationStore;
//   handleRetry: () => void;
//   handleViewMore: (data: {
//     title: string;
//     content: string;
//     visitNumber: string;
//   }) => void;
//   handleViewDetail: (visitId: number) => void;
// }) {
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
//             handleViewMore({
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

//   const columns: ColumnDef<ConsultationRecord>[] = [
//     {
//       id: "visitId",
//       headerRenderFn: () => "Visit Number",
//       cellRenderFn: (row: ConsultationRecord) =>
//         renderTruncatedCell(
//           `${row.visitId}`,
//           "Visit Number",
//           row.visitId.toString(),
//           18
//         )
//     },
//     {
//       id: "visitDate",
//         width:{kind:"flex",min:160},
//       headerRenderFn: () => "Visit Date",
//       cellRenderFn: (row: ConsultationRecord) => {
//         const dateStr = formatDate(new Date(row.visitDate));
//         return renderTruncatedCell(
//           dateStr,
//           "Visit Date",
//           row.visitId.toString(),
//           18
//         );
//       }
//     },
//     {
//       id: "visitCategory",
//       headerRenderFn: () => "Visit Category",
//       cellRenderFn: (row: ConsultationRecord) =>
//         renderTruncatedCell(
//           row.visitCategory || "",
//           "Category",
//           row.visitId.toString(),
//           18
//         )
//     },
//     {
//       id: "risks",
//       headerRenderFn: () => "Risks",
//       cellRenderFn: (row: ConsultationRecord) =>
//         renderTruncatedCell(
//           row.risks || "",
//           "Risks",
//           row.visitId.toString(),
//           18
//         )
//     },
//     {
//       id: "complaints",
//       headerRenderFn: () => "Chief Complaints",
//       cellRenderFn: (row: ConsultationRecord) =>
//         renderTruncatedCell(
//           row.complaints || "",
//           "Chief Complaints",
//           row.visitId.toString(),
//           18
//         )
//     },
//     {
//       id: "diagnosis",
//       headerRenderFn: () => "Diagnosis",
//       cellRenderFn: (row: ConsultationRecord) =>
//         renderTruncatedCell(
//           row.diagnosis || "",
//           "Diagnosis",
//           row.visitId.toString(),
//           18
//         )
//     },
//     {
//       id: "followUpDate",
//         width:{kind:"flex",min:160},
//       headerRenderFn: () => "Follow-up Date",
//       cellRenderFn: (row: ConsultationRecord) => {
//         if (!row.followUpDate) return "-";
//         const dateStr = formatDate(new Date(row.followUpDate));
//         return renderTruncatedCell(
//           dateStr,
//           "Follow-up Date",
//           row.visitId.toString(),
//           18
//         );
//       }
//     },
//     {
//       id: "actions",
//       headerRenderFn: () => "Actions",
//       cellRenderFn: (row: ConsultationRecord) => {
//         return (
//           <ActionCell
//             actions={[
//               {
//                 label: "View Details",
//                 icon: Eye,
//                 onClick: () => {
//                   handleViewDetail(row.visitId);
//                 }
//               }
//             ]}
//           />
//         );
//       }
//     }
//   ];

//   return (
//     <AdminDataTableContainer>
//       <Observer>
//         {() => (
//           <DataTable
//             columns={columns}
//             isInit={() => false}
//             isLoading={() => store.loadState.isLoading}
//             isError={() => store.loadState.isError}
//             isLoaded={() => store.loadState.isLoaded}
//             getError={() => store.loadState.error ?? new Error("Unknown Error")}
//             getData={() => store.consultations}
//             errorRenderFn={(error) => {
//               const appError = toAppError(error);
//               return (
//                 <DataTableError
//                   message={appError.message}
//                   description={appError.description}
//                   retryOptions={{ onRetry: handleRetry }}
//                 />
//               );
//             }}
//             emptyRenderFn={() => (
//               <DataTableEmpty description="No consultation records found." />
//             )}
//           />
//         )}
//       </Observer>

//       <Observer>
//         {() => store.loadState.isLoaded ? (
//           <DataTableFooter
//             currentPage={store.currentPage}
//             pageSize={store.pageSize}
//             totalItems={store.totalItems}
//             onPageChange={(page) => store.changePage(page)}
//             onPageSizeChange={(size) => store.changePageSize(size)}
//           />
//         ) : null}
//       </Observer>
//     </AdminDataTableContainer>
//   );
// }

// // Consultation Detail Content Component (Full Page with Tabs)
// function ConsultationDetailContent({ store }: { store: PatientConsultationStore }) {
//   const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

//   return (
  
//     <Observer>
//       {() => {
//         if (store.detailLoadState.isLoading) {
//           return (
//             <div className="flex justify-center items-center h-64">
//               <p className="text-slate-500">Loading consultation details...</p>
//             </div>
//           );
//         }

//         if (store.detailLoadState.isError) {
//           return (
//             <div className="flex justify-center items-center h-64">
//               <div className="text-center">
//                 <p className="text-red-600 font-semibold mb-2">Error loading details</p>
//                 <p className="text-sm text-slate-500">
//                   {store.detailLoadState.error?.message || "Unknown error"}
//                 </p>
//               </div>
//             </div>
//           );
//         }

//         if (!store.selectedConsultation) {
//           return null;
//         }

//         return (
            
//           <div className="flex flex-col h-full">
//             {/* Tabs Navigation */}
//             <div className="bg-white shadow-sm mb-4">
//  <AdminFixedContainer>
//               <nav className="flex px-6">
//                 <button
//                   type="button"
//                   onClick={() => setActiveTab('form')}
//                   className={cn(
//                     "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//                     activeTab === 'form'
//                       ? "border-primary text-primary"
//                       : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//                   )}
//                 >
//                   <FileText className="w-4 h-4" />
//                   Visit Form
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setActiveTab('TestsScansSection')}
//                   className={cn(
//                     "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//                     activeTab === 'TestsScansSection'
//                       ? "border-primary text-primary"
//                       : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//                   )}
//                 >
//                   <TestTube className="w-4 h-4" />
//                   Labs/Scans
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => setActiveTab('prescriptions')}
//                   className={cn(
//                     "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//                     activeTab === 'prescriptions'
//                       ? "border-primary text-primary"
//                       : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//                   )}
//                 >
//                   <Pill className="w-4 h-4" />
//                   Prescriptions
//                 </button>
//               </nav>
//               </AdminFixedContainer>
//             </div>

//             {/* Tab Content */}
//             <div className="flex-1 px-6 pb-6">
//               {activeTab === 'form' && <VisitFormView consultation={store.selectedConsultation} />}
//               {activeTab === 'TestsScansSection' && <TestsScansView consultation={store.selectedConsultation} />}
//               {activeTab === 'prescriptions' && <PrescriptionsView consultation={store.selectedConsultation} />}
//             </div>
//           </div>
//         );
//       }}
//     </Observer>
  
//   );
// }

// // Visit Form View Component
// function VisitFormView({ consultation }: { consultation: ConsultationRecord }) {
//   const renderValue = (text: string | null | undefined) => {
//     if (!text) return "-";
//     return text.trim() || "-";
//   };

//   return (
//     <FormCard className="divide-y divide-default">
//       {/* Visit Information */}
//       <FormCardSection>
//         <FormSectionHeader>
//           <FormSectionTitle>Visit Information</FormSectionTitle>
//         </FormSectionHeader>
//         <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 lg:p-6">
//           <FormDataItem 
//             label="Visit Category" 
//             value={consultation.visitCategory} 
//             className="lg:col-span-1" 
//           />
//           <FormDataItem 
//             label="Next Appointment Date" 
//             value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"} 
//             className="lg:col-span-1" 
//           />
//         </FormSectionContent>
//       </FormCardSection>

//       {/* Patient Complaints & Symptoms */}
//       <FormCardSection>
//         <FormSectionHeader>
//           <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
//         </FormSectionHeader>
//         <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//           <FormDataItem 
//             label="Chief Complaints" 
//             value={renderValue(consultation.complaints)} 
//             className="lg:col-span-6" 
//           />
//           <FormDataItem 
//             label="Symptoms" 
//             value={renderValue(consultation.symptoms)} 
//             className="lg:col-span-6" 
//           />
//         </FormSectionContent>
//       </FormCardSection>

//       {/* Clinical Assessment */}
//       <FormCardSection>
//         <FormSectionHeader>
//           <FormSectionTitle>Clinical Assessment</FormSectionTitle>
//         </FormSectionHeader>
//         <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//           <FormDataItem 
//             label="Diagnosis" 
//             value={renderValue(consultation.diagnosis)} 
//             className="lg:col-span-6" 
//           />
//           <FormDataItem 
//             label="Risks" 
//             value={renderValue(consultation.risks)} 
//             className="lg:col-span-6" 
//           />
//           <FormDataItem 
//             label="Plan of Management" 
//             value={renderValue(consultation.planOfManagement)} 
//             className="lg:col-span-12" 
//           />
//         </FormSectionContent>
//       </FormCardSection>
//     </FormCard>
//   );
// }

// // Tests & Scans View Component
// function TestsScansView({ consultation }: { consultation: ConsultationRecord }) {
//   const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;

//   const renderValue = (text: string | null | undefined) => {
//     if (!text) return "-";
//     return text.trim() || "-";
//   };

//   const testItems = hasInvestigations ? consultation.investigations.map(inv => inv.test).join(', ') : "";
//   const scanItems = hasInvestigations ? consultation.investigations.map(inv => inv.scans).join(', ') : "";

//   return (
//     <FormCard className="divide-y divide-default">
//       {/* Tests & Scans Section */}
//       <FormCardSection>
//         <FormSectionHeader>
//           <FormSectionTitle>Tests & Scans</FormSectionTitle>
//         </FormSectionHeader>
//         <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//           <FormDataItem 
//             label="Lab Tests Prescribed" 
//             value={renderValue(testItems)} 
//             className="lg:col-span-6" 
//           />
//           <FormDataItem 
//             label="Scans/Imaging Prescribed" 
//             value={renderValue(scanItems)} 
//             className="lg:col-span-6" 
//           />
//         </FormSectionContent>
//       </FormCardSection>
//     </FormCard>
//   );
// }

// // PrescriptionsView Component
// function PrescriptionsView({ consultation }: { consultation: ConsultationRecord }) {
//   const hasPrescriptions = consultation.prescriptions && consultation.prescriptions.length > 0;

//   // Prepare data with index
//   const data = hasPrescriptions 
//     ? consultation.prescriptions.map((p, i) => ({ ...p, index: i }))
//     : [];
//   type PrescriptionWithIndex = typeof data[0];

//   const columns: ColumnDef<PrescriptionWithIndex>[] = [
//     {
//       id: "index",
//       headerRenderFn: () => "#",
//       cellRenderFn: (row) => row.index + 1,
//     },
//     {
//       id: "medName",
//       headerRenderFn: () => "Medicine Name",
//       cellRenderFn: (row) => (
//         <span className="font-medium text-foreground">
//           {row.medName || "Unnamed Medicine"}
//         </span>
//       ),
//       width: { kind: "flex", min: 150 }
//     },
//     {
//       id: "dose",
//       headerRenderFn: () => "Dose",
//       cellRenderFn: (row) => row.dose || "-",
//       width: { kind: "flex", min: 100 }
//     },
//     {
//       id: "medIntakeTiming",
//       headerRenderFn: () => "Medication Timing",
//       cellRenderFn: (row) => row.medIntakeTiming 
//         ? row.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') 
//         : "-",
//       width: { kind: "flex", min: 150 }
//     },
//     {
//       id: "frequency",
//       headerRenderFn: () => "Frequency",
//       cellRenderFn: (row) => row.frequency || "-",
//       width: { kind: "flex", min: 100 }
//     },
//     {
//       id: "duration",
//       headerRenderFn: () => "Duration",
//       cellRenderFn: (row) => row.duration || "-",
//       width: { kind: "flex", min: 100 }
//     },
//     {
//       id: "instructions",
//       headerRenderFn: () => "Instructions",
//       cellRenderFn: (row) => row.instructions || "-",
//       width: { kind: "flex", min: 200 }
//     }
//   ];

//   return (
//     <FormCard>
//       <FormCardSection>
//         <FormSectionHeader>
//           <FormSectionTitle>
//             Prescriptions {hasPrescriptions && `(${consultation.prescriptions.length})`}
//           </FormSectionTitle>
//         </FormSectionHeader>
//         <FormSectionContent className="p-4">
//           <AdminDataTableContainer>
//             <DataTable
//               columns={columns}
//               isInit={() => false}
//               isLoading={() => false}
//               isError={() => false}
//               isLoaded={() => true}
//               getError={() => new Error("No error")}
//               getData={() => data}
//               errorRenderFn={() => null}
//               emptyRenderFn={() => (
//                 <DataTableEmpty description="No prescriptions for this visit" />
//               )}
//             />
//           </AdminDataTableContainer>
//         </FormSectionContent>
//       </FormCardSection>
//     </FormCard>
//   );
// }
import React, { useState, useRef, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Eye, Calendar, Pill, TestTube } from "lucide-react";

// Import components
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer, AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Filter } from "lucide-react";

// Import store
import { PatientConsultationStore } from "./store";
import type { ConsultationRecord } from "./model";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { cn } from "@/ui/utils/cn";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";

import { useSessionStore } from "@/features/session/context";



export default function PatientConsultationPage() {
  const sessionStore = useSessionStore();
  // Ensure patientId is a number as expected by the service
  const patientId = Number(sessionStore.patientUser.id);
 

  
  const storeRef = useRef<PatientConsultationStore | null>(null);
  const [viewMoreData, setViewMoreData] = useState<{
    title: string;
    content: string;
    visitNumber: string;
  } | null>(null);

  if (!storeRef.current) {
    storeRef.current = new PatientConsultationStore();
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.loadState.isInit && patientId) {
      store.loadConsultations(patientId);
    }
  }, [patientId]);

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  const handleRetry = () => {
    if (patientId) {
      store.loadConsultations(patientId);
    }
  };

  const handleViewDetail = async (visitId: number) => {
    if (patientId) {
      await store.viewConsultation(patientId, visitId);
      store.enterDetailMode(visitId);
    }
  };

  const handleBackToList = () => {
    store.exitDetailMode();
  };

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          <>
            {store.isListMode && (
              <>
                <AdminPageHeaderBar>
                  <AdminTitleGroup>
                    <AdminPageCrumb 
                      title="My Visit History" 
                      variant="active" 
                      icon={FileText} 
                    />
                  </AdminTitleGroup>

                  <AdminActionsGroup className="flex-1 justify-end">
                    <SearchInput
                      className="w-full max-w-sm"
                      placeholder="Search consultations..."
                      onTextChanged={(text) => store.changeSearchQuery(text)}
                    />
                    <FilterPopover store={store} />
                  </AdminActionsGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <Observer>
                    {() =>
                      store.loadState.isLoading ? (
                        <div className="flex justify-center items-center h-64">
                          <p className="text-slate-500">Loading your consultation history...</p>
                        </div>
                      ) : (
                        <ConsultationTableContent 
                          store={store}
                          handleRetry={handleRetry}
                          handleViewMore={handleViewMore}
                          handleViewDetail={handleViewDetail}
                        />
                      )
                    }
                  </Observer>
                </AdminScrollableContainer>
              </>
            )}

            {store.isDetailMode && (
              <>
                <AdminPageHeaderBar>
                  <AdminTitleGroup>
                    <AdminPageCrumb 
                      title="My Visit History" 
                      variant="inactive"
                      icon={FileText}
                      onClick={handleBackToList}
                    />
                    <span className="text-slate-400 mx-2">/</span>
                    <AdminPageCrumb 
                      title={`Visit (${store.currentVisitId})`}
                      variant="active" 
                      icon={Eye} 
                    />
                    {store.selectedConsultation && (
                      <div className="hidden md:flex items-center text-sm text-muted-foreground ml-6 gap-6">
                        <span className="flex items-center gap-2">
                          <span>Seen by:</span>
                          <span className="font-medium text-foreground">{store.selectedConsultation.doctorName || '-'}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          <span>Visit Date:</span>
                          <span className="font-medium text-foreground">{formatDate(new Date(store.selectedConsultation.visitDate))}</span>
                        </span>
                      </div>
                    )}
                  </AdminTitleGroup>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                  <ConsultationDetailContent store={store} />
                </AdminScrollableContainer>
              </>
            )}
          </>
        )}
      </Observer>

      {/* View More Dialog */}
      <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {viewMoreData?.title}
              {viewMoreData?.visitNumber && (
                <span className="text-sm text-muted-foreground ml-2">
                  (Visit ({viewMoreData.visitNumber}))
                </span>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4 p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
            <p className="whitespace-pre-wrap">{viewMoreData?.content}</p>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              variant="outline"
              onClick={() => setViewMoreData(null)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminFixedMain>
  );
}

// Filter Popover Component
function FilterPopover({ store }: { store: PatientConsultationStore }) {
  const [open, setOpen] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    if (open) {
      setFromDate(store.fromDate || "");
      setToDate(store.toDate || "");
    }
  }, [open]);

  const apply = () => {
    store.setDateFilters(fromDate, toDate);
    setOpen(false);
  };

  const clear = () => {
    setFromDate("");
    setToDate("");
    store.setDateFilters("", "");
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} /> Filters
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-6">
        <div>
          <h3 className="text-sm font-semibold mb-2">Date Range</h3>
          <div className="grid grid-cols-2 gap-3">
            <Input 
              type="date" 
              value={fromDate} 
              onChange={(e) => setFromDate(e.target.value)} 
            />
            <Input 
              type="date" 
              value={toDate} 
              onChange={(e) => setToDate(e.target.value)} 
            />
          </div>
        </div>

        <div className="flex justify-between border-t pt-3">
          <Button variant="ghost" size="sm" onClick={clear}>Clear</Button>
          <Button size="sm" onClick={apply}>Apply</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Table Component
function ConsultationTableContent({ 
  store,
  handleRetry,
  handleViewMore,
  handleViewDetail
}: {
  store: PatientConsultationStore;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
  handleViewDetail: (visitId: number) => void;
}) {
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
            handleViewMore({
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

  const columns: ColumnDef<ConsultationRecord>[] = [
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
        width:{kind:"flex",min:160},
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
      headerRenderFn: () => "Visit Category",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.visitCategory || "",
          "Category",
          row.visitId.toString(),
          18
        )
    },
    {
      id: "risks",
      headerRenderFn: () => "Risks",
      cellRenderFn: (row: ConsultationRecord) =>
        renderTruncatedCell(
          row.risks || "",
          "Risks",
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
        width:{kind:"flex",min:160},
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
      id: "actions",
      headerRenderFn: () => "Actions",
      cellRenderFn: (row: ConsultationRecord) => {
        return (
          <ActionCell
            actions={[
              {
                label: "View Details",
                icon: Eye,
                onClick: () => {
                  handleViewDetail(row.visitId);
                }
              }
            ]}
          />
        );
      }
    }
  ];

  return (
    <AdminDataTableContainer>
      <Observer>
        {() => (
          <DataTable
            columns={columns}
            isInit={() => false}
            isLoading={() => store.loadState.isLoading}
            isError={() => store.loadState.isError}
            isLoaded={() => store.loadState.isLoaded}
            getError={() => store.loadState.error ?? new Error("Unknown Error")}
            getData={() => store.consultations}
            errorRenderFn={(error) => {
              const appError = toAppError(error);
              return (
                <DataTableError
                  message={appError.message}
                  description={appError.description}
                  retryOptions={{ onRetry: handleRetry }}
                />
              );
            }}
            emptyRenderFn={() => (
              <DataTableEmpty description="No consultation records found." />
            )}
          />
        )}
      </Observer>

      <Observer>
        {() => store.loadState.isLoaded ? (
          <DataTableFooter
            currentPage={store.currentPage}
            pageSize={store.pageSize}
            totalItems={store.totalItems}
            onPageChange={(page) => store.changePage(page)}
            onPageSizeChange={(size) => store.changePageSize(size)}
          />
        ) : null}
      </Observer>
    </AdminDataTableContainer>
  );
}

// Consultation Detail Content Component (Full Page with Tabs)
function ConsultationDetailContent({ store }: { store: PatientConsultationStore }) {
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions' | 'TestsScansSection' | 'Nextappointment'>('form');

  return (
    <Observer>
      {() => {
        if (store.detailLoadState.isLoading) {
          return (
            <div className="flex justify-center items-center h-64">
              <p className="text-slate-500">Loading consultation details...</p>
            </div>
          );
        }

        if (store.detailLoadState.isError) {
          return (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <p className="text-red-600 font-semibold mb-2">Error loading details</p>
                <p className="text-sm text-slate-500">
                  {store.detailLoadState.error?.message || "Unknown error"}
                </p>
              </div>
            </div>
          );
        }

        if (!store.selectedConsultation) {
          return null;
        }

        return (
          <AdminFixedContainer>
            {/* Tabs Navigation */}
            <div className="bg-white shadow-sm mb-4">
              <nav className="flex px-6">
                <button
                  type="button"
                  onClick={() => setActiveTab('form')}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'form'
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <FileText className="w-4 h-4" />
                  Visit Form
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('TestsScansSection')}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'TestsScansSection'
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <TestTube className="w-4 h-4" />
                  Labs/Scans
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('prescriptions')}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
                    activeTab === 'prescriptions'
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
                  )}
                >
                  <Pill className="w-4 h-4" />
                  Prescriptions
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'form' && (
              <div className="p-6">
                <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <VisitFormView consultation={store.selectedConsultation} />
                </FormCard>
              </div>
            )}

            {activeTab === 'TestsScansSection' && (
              <div className="p-6">
                <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <TestsScansView consultation={store.selectedConsultation} />
                </FormCard>
              </div>
            )}

            {activeTab === 'prescriptions' && (
              <div className="p-6">
                <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                  <PrescriptionsView consultation={store.selectedConsultation} />
                </FormCard>
              </div>
            )}
          </AdminFixedContainer>
        );
      }}
    </Observer>
  );
}

// Visit Form View Component
function VisitFormView({ consultation }: { consultation: ConsultationRecord }) {
  const renderValue = (text: string | null | undefined) => {
    if (!text) return "-";
    return text.trim() || "-";
  };

  return (
    <>
      {/* Visit Information */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Visit Information</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Visit Category" 
            value={consultation.visitCategory} 
            className="lg:col-span-1" 
          />
          <FormDataItem 
            label="Next Appointment Date" 
            value={consultation.followUpDate ? formatDate(new Date(consultation.followUpDate)) : "-"} 
            className="lg:col-span-1" 
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Patient Complaints & Symptoms */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Chief Complaints" 
            value={renderValue(consultation.complaints)} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Symptoms" 
            value={renderValue(consultation.symptoms)} 
            className="lg:col-span-6" 
          />
        </FormSectionContent>
      </FormCardSection>

      {/* Clinical Assessment */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Clinical Assessment</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
          <FormDataItem 
            label="Diagnosis" 
            value={renderValue(consultation.diagnosis)} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Risks" 
            value={renderValue(consultation.risks)} 
            className="lg:col-span-6" 
          />
          <FormDataItem 
            label="Plan of Management" 
            value={renderValue(consultation.planOfManagement)} 
            className="lg:col-span-12" 
          />
        </FormSectionContent>
      </FormCardSection>
    </>
  );
}

// Tests & Scans View Component
function TestsScansView({ consultation }: { consultation: ConsultationRecord }) {
  const hasInvestigations = consultation.investigations && consultation.investigations.length > 0;

  const renderValue = (text: string | null | undefined) => {
    if (!text) return "-";
    return text.trim() || "-";
  };

  const testItems = hasInvestigations ? consultation.investigations.map(inv => inv.test).join(', ') : "";
  const scanItems = hasInvestigations ? consultation.investigations.map(inv => inv.scans).join(', ') : "";

  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Tests & Scans</FormSectionTitle>
      </FormSectionHeader>
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <FormDataItem 
          label="Lab Tests Prescribed" 
          value={renderValue(testItems)} 
          className="lg:col-span-6" 
        />
        <FormDataItem 
          label="Scans/Imaging Prescribed" 
          value={renderValue(scanItems)} 
          className="lg:col-span-6" 
        />
      </FormSectionContent>
    </FormCardSection>
  );
}

// PrescriptionsView Component
function PrescriptionsView({ consultation }: { consultation: ConsultationRecord }) {
  const hasPrescriptions = consultation.prescriptions && consultation.prescriptions.length > 0;

  // Prepare data with index
  const data = hasPrescriptions 
    ? consultation.prescriptions.map((p, i) => ({ ...p, index: i }))
    : [];
  type PrescriptionWithIndex = typeof data[0];

  const columns: ColumnDef<PrescriptionWithIndex>[] = [
    {
      id: "index",
      headerRenderFn: () => "#",
      cellRenderFn: (row) => row.index + 1,
    },
    {
      id: "medName",
      headerRenderFn: () => "Medicine Name",
      cellRenderFn: (row) => (
        <span className="font-medium text-foreground">
          {row.medName || "Unnamed Medicine"}
        </span>
      ),
      width: { kind: "flex", min: 150 }
    },
    {
      id: "dose",
      headerRenderFn: () => "Dose",
      cellRenderFn: (row) => row.dose || "-",
      width: { kind: "flex", min: 100 }
    },
    {
      id: "medIntakeTiming",
      headerRenderFn: () => "Medication Timing",
      cellRenderFn: (row) => row.medIntakeTiming 
        ? row.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ') 
        : "-",
      width: { kind: "flex", min: 150 }
    },
    {
      id: "frequency",
      headerRenderFn: () => "Frequency",
      cellRenderFn: (row) => row.frequency || "-",
      width: { kind: "flex", min: 100 }
    },
    {
      id: "duration",
      headerRenderFn: () => "Duration",
      cellRenderFn: (row) => row.duration || "-",
      width: { kind: "flex", min: 100 }
    },
    {
      id: "instructions",
      headerRenderFn: () => "Instructions",
      cellRenderFn: (row) => row.instructions || "-",
      width: { kind: "flex", min: 200 }
    }
  ];

  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>
          Prescriptions {hasPrescriptions && `(${consultation.prescriptions.length})`}
        </FormSectionTitle>
      </FormSectionHeader>
      <FormSectionContent className="p-4">
        <AdminDataTableContainer>
          <DataTable
            columns={columns}
            isInit={() => false}
            isLoading={() => false}
            isError={() => false}
            isLoaded={() => true}
            getError={() => new Error("No error")}
            getData={() => data}
            errorRenderFn={() => null}
            emptyRenderFn={() => (
              <DataTableEmpty description="No prescriptions for this visit" />
            )}
          />
        </AdminDataTableContainer>
      </FormSectionContent>
    </FormCardSection>
  );
}