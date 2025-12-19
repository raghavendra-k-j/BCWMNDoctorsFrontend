// import React, { useState, useRef, useEffect } from "react";
// import { useParams, useNavigate, useLocation } from "react-router-dom";
// import { Observer } from "mobx-react-lite";

// // Import your actual components
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import { SelectFormField } from "@/ui/components/select-field/select-form-field";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import { DateFormField } from "@/ui/components/date-field/date-form-field";
// import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//   AdminPageHeaderBar,
//   AdminTitleGroup,
//   AdminActionsGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { Button } from "@/ui/components/button";
// import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
// import { cn } from "@/ui/utils/cn";
// import { Checkbox } from "@/ui/components/checkbox";
// import { Label } from "@/ui/components/label";
// import { toAppError } from "@/core/error/app-error-factory";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
// import { Calendar, FileText, Pill, TestTube } from "lucide-react";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/ui/components/dialog";
// import { SearchInput } from "@/ui/components/search-input";
// import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
// import { ConsultationFormStore } from "./store";
// import { useSessionStore } from "@/features/session/context";
// import { ConsultationFormContext, useConsultationFormStore } from "./context";
// import { GenericFilterPopover } from "./fliter";
// import { useConsultationColumns } from "./columtable";
// import { PrescriptionSection } from "./presciption";
// import AppointmentDetails from "./appdetails/appointment";
// import LastVisitStatus from "./lastvisit/lastvisit";
// import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

// // Visit Type Options
// class VisitType {
//   constructor(public value: string, public label: string) {}



//   static readonly ANTENATAL = new VisitType("Antenatal", "Antenatal");
//   static readonly POSTNATAL = new VisitType("Postnatal", "Postnatal");
//   static readonly GYNAE = new VisitType("Gynae", "Gynae");
//   static readonly TRIAGE = new VisitType("Triage", "Triage");
//   // static readonly ONLINE = new VisitType("Online", "Online");


//   static readonly values = [
//     // VisitType.ONLINE,
//     VisitType.ANTENATAL,
//     VisitType.POSTNATAL,
//     VisitType.GYNAE,
//     VisitType.TRIAGE
//   ];
// }

// // Helper functions to build routes - context-aware for patient vs admin
// const buildConsultationFormRoute = (patientId: string | number) => {
//   const isPatientContext = window.location.pathname.startsWith('/patient');
//   return isPatientContext 
//     ? `/patient/consultation-form/${patientId}`
//     : `/admin/patients/${patientId}/consultation-form`;
// };

// const buildConsultationFormAddRoute = (patientId: string | number) => {
//   const isPatientContext = window.location.pathname.startsWith('/patient');
//   return isPatientContext
//     ? `/patient/consultation-form/${patientId}/add`
//     : `/admin/patients/${patientId}/consultation-form/add`;
// };

// // Main component
// export default function ConsultationFormPage() {
//   const { patientId } = useParams<{ patientId: string }>();
//   const location = useLocation();
//   const storeRef = useRef<ConsultationFormStore | null>(null);
//   const sessionStore = useSessionStore();
  
//   // Detect if we're in patient context (vs admin context)
//   const isPatientContext = location.pathname.startsWith('/patient');

//   if (!storeRef.current) {
//     storeRef.current = new ConsultationFormStore(sessionStore);
//   }

//   useEffect(() => {
//     if (!patientId || !storeRef.current) return;

//     const store = storeRef.current;
//     const isAddRoute = location.pathname.endsWith('/add');
//     const isBaseRoute = location.pathname === buildConsultationFormRoute(patientId);

//     console.log("Route changed:", {
//       pathname: location.pathname,
//       isAddRoute,
//       isBaseRoute,
//       currentMode: store.mode
//     });

//     // Load consultations data on initial mount
//     if (store.loadState.isInit) {
//       store.loadConsultations(Number(patientId));
//     }

//     // Handle route-based mode changes
//     if (isAddRoute) {
//       if (!store.isAddMode) {
//         store.enterAddMode();
//       }
//     } else if (isBaseRoute) {
//       // View mode - exit form if it's open
//       if (store.isFormOpen) {
//         console.log("Exiting form mode due to navigation to base route");
//         store.exitFormMode();
//       }
//     }
//   }, [patientId, location.pathname]);

//   return (
//     <ConsultationFormContext.Provider value={storeRef.current}>
//       <PageInner />
//     </ConsultationFormContext.Provider>
//   );
// }

// function PageInner() {
//   const store = useConsultationFormStore();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { patientId } = useParams<{ patientId: string }>();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
//   const [viewMoreData, setViewMoreData] = useState<{
//     title: string;
//     content: string;
//     visitNumber: string;
//   } | null>(null);
  
//   // Detect if we're in patient context
//   const isPatientContext = location.pathname.startsWith('/patient');

//   const handleEdit = (consultationId: string) => {
//     console.log("handleEdit called with consultationId:", consultationId);
//     // Just call the store method directly, no navigation
//     store.enterEditMode(consultationId);
//   };

//   const handleAddNew = () => {
//     if (patientId) {
//       navigate(buildConsultationFormAddRoute(patientId));
//     }
//   };

//   const handleCancel = (e?: React.MouseEvent) => {
//     if (e) {
//       e.preventDefault();
//     }
    
//     if (store.hasUnsavedChanges) {
//       setShowUnsavedChangesDialog(true);
//     } else {
//       // Exit form mode and navigate
//       store.exitFormMode();
//       navigateToList();
//     }
//   };

//   const handleDiscardChanges = () => {
//     setShowUnsavedChangesDialog(false);
//     store.exitFormMode();
//     store.resetForm();
//     navigateToList();
//   };

//   const navigateToList = () => {
//     if (patientId) {
//       console.log("Navigating to list view:", buildConsultationFormRoute(patientId));
//       // Always navigate to base consultation form route
//       navigate(buildConsultationFormRoute(patientId));
//     }
//   };
// const handleSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
//   const success = await store.saveConsultation();
  
//   if (success !== false) {
//     store.exitFormMode();
//     navigateToList();
//   }
// };
//   // const handleSubmit = async (e: React.FormEvent) => {
//   //   e.preventDefault();
//   //   console.log("=== Form Submit Handler Called ===");
//   //   console.log("Current mode:", store.mode);
//   //   console.log("Is Add Mode:", store.isAddMode);
//   //   console.log("Is Edit Mode:", store.isEditMode);
    
//   //   const success = await store.saveConsultation();
//   //   console.log("Save result:", success);
    
//   //   if (success !== false) {
//   //     console.log("Save successful, exiting form mode and navigating to list");
//   //     store.exitFormMode();
//   //     navigateToList();
//   //   } else {
//   //     console.log("Save failed, staying on form");
//   //   }
//   // };

//   const handleRetry = () => {
//     if (store.currentPatientId) {
//       store.loadConsultations(store.currentPatientId);
//     }
//   };

//   const handleViewMore = (data: {
//     title: string;
//     content: string;
//     visitNumber: string;
//   }) => {
//     setViewMoreData(data);
//   };

//   return (
//     <AdminFixedMain asChild>
//       <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
//         <AdminPageHeaderBar>
//           <AdminTitleGroup>
//   <Observer>
//     {() => (
//       <>
//         {/* ---------- VIEW MODE ---------- */}
//         {store.isViewMode && (
//           <AdminPageCrumb
          
//             title="Visit History"
//             variant="active"
//             icon={FileText}
//           />
//         )}

//         {/* ---------- ADD MODE ---------- */}
//         {store.isAddMode && (
//           <>
//             <AdminPageCrumb
//               title="Visit History"
//                variant="inactive"
//               icon={FileText}
//               onClick={handleCancel}   // 👈 Click behaves like Cancel button
             
//             />
//             <AdminPageCrumbSeparator />

//             <AdminPageCrumb
//               title="Add Visit "
//               variant="active"
//               icon={FileText}
//             />
//           </>
//         )}

//         {/* ---------- EDIT MODE ---------- */}
//         {store.isEditMode && (
//           <>
//             <AdminPageCrumb
//               title="Visit History"
//                variant="inactive"
//               icon={FileText}
//               onClick={handleCancel}   // 👈 Click behaves like Cancel button
          
//             />
//             <AdminPageCrumbSeparator />

//             <AdminPageCrumb
//               title="Edit Visit"
//               variant="active"
//               icon={FileText}
//             />
//           </>
//         )}
//       </>
//     )}
//   </Observer>
// </AdminTitleGroup>

//           {/* <AdminTitleGroup>
//             <Observer>
//               {() => (
//                 <>
//                   {store.isViewMode && (
//                     <AdminPageCrumb title="Consultation History" variant="active" icon={FileText} />
//                   )}
                  
//                   {store.isAddMode && (
//                     <AdminPageCrumb title="Add Consultation" variant="active" icon={FileText} />

//                   )}
                  
//                   {store.isEditMode && (
//                     <AdminPageCrumb title="Edit Consultation" variant="active" icon={FileText} />
//                   )}
//                 </>
//               )}
//             </Observer>
//           </AdminTitleGroup> */}

//           <Observer>
//             {() => {
//               if (store.isFormOpen) {
//                 return (
//                   <AdminActionsGroup>
//                     <Button 
//                       variant="outline"
//                       type="button"
//                       onClick={handleCancel}
//                       disabled={store.submitState.isLoading}
//                     >
//                       Cancel
//                     </Button>

//                     {/* Hide Save/Update button for patients */}
//                     {!isPatientContext && (
//                       <SaveButton
//                         text={
//                           store.submitState.isLoading
//                             ? "Saving..."
//                             : store.isEditMode
//                             ? "Update Visit"
//                             : "Save Visit"
//                         }
//                         type="submit"
//                         loading={store.submitState.isLoading}
//                         disabled={store.submitState.isLoading}
//                       />
//                     )}
//                   </AdminActionsGroup>
//                 );
//               }

//               return (
//                 <AdminActionsGroup className="flex-1 justify-end">
//                   <SearchInput
//                     className="w-full max-w-sm"
//                     placeholder="Search by doctor name..."
//                     onTextChanged={(text) => store.changeSearchQuery(text)}
//                   />
//                   <GenericFilterPopover
//                     store={store}
//                     filterConfig={{
//                       enableDate: true,
//                     }}
//                   />

//                   {/* Hide Add Consultation button for patients */}
//                   {!isPatientContext && (
//                     <Button
//                       variant="default"
//                       onClick={handleAddNew}
//                     >
//                       Add Visit 
//                     </Button>
//                   )}
//                 </AdminActionsGroup>
//               );
//             }}
//           </Observer>
//         </AdminPageHeaderBar>

//         <AdminScrollableContainer>
//           <Observer>
//             {() =>
//               store.loadState.isLoading ? (
//                 <div className="flex justify-center items-center h-64">
//                   <p className="text-slate-500">Loading...</p>
//                 </div>
//               ) : store.isFormOpen ? (
//                 <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
//                   <ConsultationFormContent />
//                 </UnsavedChangesGuard>
//               ) : (
//                 <ConsultationTableContent 
//                   handleEdit={handleEdit}
//                   handleRetry={handleRetry}
//                   handleViewMore={handleViewMore}
//                 />
//               )
//             }
//           </Observer>
//         </AdminScrollableContainer>

//         <ConfirmationDialog
//           open={showUnsavedChangesDialog}
//           onOpenChange={setShowUnsavedChangesDialog}
//           title="Leave without saving?"
//           description="Your unsaved changes will be lost. Are you sure you want to leave?"
//           confirmLabel="Leave without Saving"
//           cancelLabel="Stay on Page"
//           onConfirm={handleDiscardChanges}
//           variant="destructive"
//         />

//         <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
//           <DialogContent className="max-w-2xl">
//             <DialogHeader>
//               <DialogTitle>
//                 {viewMoreData?.title}
//                 {viewMoreData?.visitNumber && (
//                   <span className="text-sm text-muted-foreground ml-2">
//                     (Visit #{viewMoreData.visitNumber})
//                   </span>
//                 )}
//               </DialogTitle>
//             </DialogHeader>
//             <div className="mt-4 p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
//               <p className="whitespace-pre-wrap">{viewMoreData?.content}</p>
//             </div>
//             <div className="flex justify-end mt-4">
//               <Button
//                 variant="outline"
//                 onClick={() => setViewMoreData(null)}
//               >
//                 Close
//               </Button>
//             </div>
//           </DialogContent>
//         </Dialog>
//       </form>
//     </AdminFixedMain>
//   );
// }

// // Table component
// function ConsultationTableContent({ 
//   handleEdit,
//   handleRetry,
//   handleViewMore
// }: {
//   handleEdit: (consultationId: string) => void;
//   handleRetry: () => void;
//   handleViewMore: (data: {
//     title: string;
//     content: string;
//     visitNumber: string;
//   }) => void;
// }) {
//   const store = useConsultationFormStore();
//   const location = useLocation();
  
//   // Detect if we're in patient context
//   const isPatientContext = location.pathname.startsWith('/patient');
  
//   const columns = useConsultationColumns({
//     onEdit: handleEdit, 
//     store,
//     onViewMore: handleViewMore,
//     isPatientContext
//   });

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
//             getError={() => store.loadState.error}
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
//               <DataTableEmpty description="No consultation records found. Click 'Add Consultation' to create a new record." />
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

// export function ConsultationFormContent() {
//   const store = useConsultationFormStore();
//   const location = useLocation();
//   const [activeTab, setActiveTab] = useState<'form' | 'prescriptions'|'TestsScansSection'|'Nextappointment'>('form');
  
//   // Detect if we're in patient context
//   const isPatientContext = location.pathname.startsWith('/patient');


//   return (
//     <AdminFixedContainer>
//       {/* Fixed Tabs Navigation */}
//       <div className="bg-white shadow-sm mb-4">
//         <nav className="flex">
//           <button
//             type="button"
//             onClick={() => setActiveTab('form')}
//             className={cn(
//               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//               activeTab === 'form'
//                 ? "border-primary text-primary"
//                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//             )}
//           >
//             <FileText className="w-4 h-4" />
//             Visit Form
//           </button>
//           <button
//             type="button"
//             onClick={() => setActiveTab('TestsScansSection')}
//             className={cn(
//               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//               activeTab === 'TestsScansSection'
//                 ? "border-primary text-primary"
//                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//             )}
//           >
//             <TestTube className="w-4 h-4" />
//             Labs/Scans
//           </button>
          
//           <button
//             type="button"
//             onClick={() => setActiveTab('prescriptions')}
//             className={cn(
//               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//               activeTab === 'prescriptions'
//                 ? "border-primary text-primary"
//                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//             )}
//           >
//             <Pill className="w-4 h-4" />
//             Prescriptions
//           </button>
//           <button
//             type="button"
//             onClick={() => setActiveTab('Nextappointment')}
//             className={cn(
//               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
//               activeTab === 'Nextappointment'
//                 ? "border-primary text-primary"
//                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
//             )}
//           >
//             <Calendar className="w-4 h-4" />
//             Next Appointment
//           </button>
//         </nav>
//       </div>

//       {/* Tab Content - Visit Form with Fixed Height Scrollable Panels */}
//        {activeTab === 'form' && (
//         <div className="p-6">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//             <div className="lg:col-span-2">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
//                 <VisitInformationSection />
//                 <PatientComplaintsSection />
//                 <ClinicalAssessmentSection />
//               </FormCard>
//             </div>
           
//             {/* Hide right sidebar (Appointment Details & Last Visit) for patients */}
//             {!isPatientContext && (
//               <div className="lg:col-span-1">
//                 <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
//                   <AppointmentDetails patientId={store.currentPatientId || undefined} />
//                   <Observer>
//                     {() => {
//                       const patientId = store.currentPatientId;
//                       const visitId = store.lastVisitId;
//                       const currentVisitNumber = store.visitNumber.value;
                      
//                       // For the first visit (visit number = 1), show no previous data message
//                       if (currentVisitNumber === "1") {
//                         return (
//                           <div className="text-xs text-gray-500 p-3">
//                             No previous visit data available (First Visit)
//                           </div>
//                         );
//                       }
                      
//                       // Only render if both IDs are available and it's not the first visit
//                       if (!patientId || !visitId) {
//                         return (
//                           <div className="text-xs text-gray-500 p-3">
//                             No previous visit data available
//                           </div>
//                         );
//                       }
                      
//                       return (
//                         <LastVisitStatus 
//                           patientId={patientId} 
//                           visitId={visitId}
//                         />
//                       );
//                     }}
//                   </Observer>
//                 </FormCard>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
    
//       {activeTab === 'TestsScansSection' && (
//          <div className="p-6">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-2">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
//                 <TestsScansSection />
//               </FormCard>
//             </div>
           
//             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-1">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
//                 <AppointmentDetails patientId={store.currentPatientId || undefined} />
//                 <Observer>
//                   {() => {
//                     const patientId = store.currentPatientId;
//                     const visitId = store.lastVisitId;
//                     const currentVisitNumber = store.visitNumber.value;
                    
//                     if (currentVisitNumber === "1") {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available (First Visit)
//                         </div>
//                       );
//                     }
                    
//                     if (!patientId || !visitId) {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available
//                         </div>
//                       );
//                     }
                    
//                     return (
//                       <LastVisitStatus 
//                         patientId={patientId} 
//                         visitId={visitId}
//                       />
//                     );
//                   }}
//                 </Observer>
//               </FormCard>
//             </div>
//           </div>
//         </div>
//       )}

//       {activeTab === 'prescriptions' && (
//          <div className="p-6">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-2">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
//                 <PrescriptionSection />
//               </FormCard>
//             </div>
           
//             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-1">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
//                 <AppointmentDetails patientId={store.currentPatientId || undefined} />
//                 <Observer>
//                   {() => {
//                     const patientId = store.currentPatientId;
//                     const visitId = store.lastVisitId;
//                     const currentVisitNumber = store.visitNumber.value;
                    
//                     if (currentVisitNumber === "1") {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available (First Visit)
//                         </div>
//                       );
//                     }
                    
//                     if (!patientId || !visitId) {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available
//                         </div>
//                       );
//                     }
                    
//                     return (
//                       <LastVisitStatus 
//                         patientId={patientId} 
//                         visitId={visitId}
//                       />
//                     );
//                   }}
//                 </Observer>
//               </FormCard>
//             </div>
//           </div>
//         </div>
//       )}

//       {activeTab === 'Nextappointment' && (
//          <div className="p-6">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-2">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
//                 <DetailPanelCard><FollowUpSection /></DetailPanelCard>
//               </FormCard>
//             </div>
           
//             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-1">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
//                 <AppointmentDetails patientId={store.currentPatientId || undefined} />
//                 <Observer>
//                   {() => {
//                     const patientId = store.currentPatientId;
//                     const visitId = store.lastVisitId;
//                     const currentVisitNumber = store.visitNumber.value;
                    
//                     if (currentVisitNumber === "1") {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available (First Visit)
//                         </div>
//                       );
//                     }
                    
//                     if (!patientId || !visitId) {
//                       return (
//                         <div className="text-xs text-gray-500 p-3">
//                           No previous visit data available
//                         </div>
//                       );
//                     }
                    
//                     return (
//                       <LastVisitStatus 
//                         patientId={patientId} 
//                         visitId={visitId}
//                       />
//                     );
//                   }}
//                 </Observer>
//               </FormCard>
//             </div>
//           </div>
//         </div>
//       )}
//     </AdminFixedContainer>
//   );
// }

// // Visit Information Section
// function VisitInformationSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <FormCardSection>
//       <FormSectionHeader>
//         <FormSectionTitle>Visit Information</FormSectionTitle>
//       </FormSectionHeader>
      
//       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//         <Observer>
//           {() => (
//             <>
//               <TextFormField
//                 id="input-visit-number"
//                 label="Visit Number"
//                 placeholder="Enter visit number"
//                 field={store.visitNumber}
//                 required
//                 disabled
//                 className="lg:col-span-4"
//               />
              
//               <SelectFormField
//                 id="input-visit-type"
//                 label="Visit Category "
//                 placeholder="Select Visit Category "
//                 field={store.visitType as any}
//                 options={VisitType.values.map(t => t.value)}
//                 optionValue={(value) => value}
//                 optionLabel={(value) => VisitType.values.find(t => t.value === value)?.label || value}
//                 className="lg:col-span-4"
//               />
              
//               <TextFormField
//                 id="input-seen-by"
//                 label="Seen By (Doctor)"
//                 placeholder="Enter doctor name"
//                 field={store.seenBy}
//                 required
//                 disabled
//                 className="lg:col-span-4"
//               />
//             </>
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }

// // Patient Complaints & Symptoms Section
// function PatientComplaintsSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <FormCardSection>
//       <FormSectionHeader>
//         <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
//       </FormSectionHeader>
      
//       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//         <Observer>
//           {() => (
//             <>
//               <TextareaFormField
//                 id="input-chief-complaints"
//                 label="Chief Complaints"
//                 placeholder="Enter chief complaints"
//                 field={store.chiefComplaints}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
              
//               <TextareaFormField
//                 id="input-symptoms"
//                 label="Symptoms"
//                 placeholder="Enter symptoms"
//                 field={store.symptoms}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
//             </>
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }

// // Clinical Assessment Section
// function ClinicalAssessmentSection() {
//   const store = useConsultationFormStore();
//   const location = useLocation();
  
//   // Detect if we're in patient context
//   const isPatientContext = location.pathname.startsWith('/patient');
  
//   return (
//     <FormCardSection>
//       <FormSectionHeader>
//         <FormSectionTitle>Clinical Assessment</FormSectionTitle>
//       </FormSectionHeader>
      
//       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//         <Observer>
//           {() => (
//             <>
//               <TextareaFormField
//                 id="input-diagnosis"
//                 label="Diagnosis"
//                 placeholder="Enter diagnosis"
//                 field={store.diagnosis}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
              
//               <TextareaFormField
//                 id="input-risks"
//                 label="Risks"
//                 placeholder="Enter risks"
//                 field={store.risks}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
              
//               <TextareaFormField
//                 id="input-plan-of-management"
//                 label="Plan of Management"
//                 placeholder="Enter plan of management"
//                 field={store.planOfManagement}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
              
//               {/* Hide Doctor Notes for patients */}
//               {!isPatientContext && (
//                 <div className="lg:col-span-6 space-y-2">
//                   <TextareaFormField
//                     id="input-doctor-notes"
//                     label="Doctor Private Notes"
//                     placeholder="Enter additional observations"
//                     field={store.doctorNotes}
//                     rows={4}
//                   />
//                   <label>These will not be visible to the patient or printed</label>
//                 </div>
//               )}
//             </>
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }

// // Tests & Scans Section
// function TestsScansSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <FormCardSection>
//       <FormSectionHeader>
//         <FormSectionTitle>Tests & Scans</FormSectionTitle>
//       </FormSectionHeader>
      
//       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//         <Observer>
//           {() => (
//             <>
//               <TextareaFormField
//                 id="input-lab-tests"
//                 label="Lab Tests Prescribed"
//                 placeholder="Enter lab tests prescribed"
//                 field={store.labTests}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
              
//               <TextareaFormField
//                 id="input-scans-imaging"
//                 label="Scans/Imaging Prescribed"
//                 placeholder="Enter scans/imaging prescribed"
//                 field={store.scansImaging}
//                 rows={4}
//                 className="lg:col-span-6"
//               />
//             </>
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }

// // Follow-Up Section
// function FollowUpSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <FormCardSection>
//       <FormSectionHeader>
//         <FormSectionTitle>Follow-Up</FormSectionTitle>
//       </FormSectionHeader>
      
//       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
//         <Observer>
//           {() => (
//             <>
//               {/* Radio Button Group */}
//               <div className="lg:col-span-4">
//                 <Label className="text-sm font-medium text-gray-700 mb-2 block">
//                   Follow-up Type
//                 </Label>
//                 <div className="space-y-2 mt-2">
//                   <div 
//                     className={cn(
//                       "flex items-center p-2 rounded-md cursor-pointer transition-colors",
//                       "hover:bg-gray-50",
//                       store.followUpType.value === "weeks" && "bg-blue-50 border border-blue-200"
//                     )}
//                     onClick={() => store.followUpType.set("weeks")}
//                   >
//                     <input
//                       type="radio"
//                       id="follow-up-weeks"
//                       name="followUpType"
//                       value="weeks"
//                       checked={store.followUpType.value === "weeks"}
//                       onChange={(e) => store.followUpType.set(e.target.value)}
//                       className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//                     />
//                     <Label 
//                       htmlFor="follow-up-weeks" 
//                       className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
//                     >
//                       Weeks
//                     </Label>
//                   </div>

//                   <div 
//                     className={cn(
//                       "flex items-center p-2 rounded-md cursor-pointer transition-colors",
//                       "hover:bg-gray-50",
//                       store.followUpType.value === "days" && "bg-blue-50 border border-blue-200"
//                     )}
//                     onClick={() => store.followUpType.set("days")}
//                   >
//                     <input
//                       type="radio"
//                       id="follow-up-days"
//                       name="followUpType"
//                       value="days"
//                       checked={store.followUpType.value === "days"}
//                       onChange={(e) => store.followUpType.set(e.target.value)}
//                       className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//                     />
//                     <Label 
//                       htmlFor="follow-up-days" 
//                       className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
//                     >
//                       Days
//                     </Label>
//                   </div>

//                   <div 
//                     className={cn(
//                       "flex items-center p-2 rounded-md cursor-pointer transition-colors",
//                       "hover:bg-gray-50",
//                       store.followUpType.value === "date" && "bg-blue-50 border border-blue-200"
//                     )}
//                     onClick={() => store.followUpType.set("date")}
//                   >
//                     <input
//                       type="radio"
//                       id="follow-up-date"
//                       name="followUpType"
//                       value="date"
//                       checked={store.followUpType.value === "date"}
//                       onChange={(e) => store.followUpType.set(e.target.value)}
//                       className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
//                     />
//                     <Label 
//                       htmlFor="follow-up-date" 
//                       className="ml-2 text-sm font-medium text-gray-700 cursor-pointer"
//                     >
//                       Date
//                     </Label>
//                   </div>
//                 </div>
//               </div>
              
//               {/* Number Input (Weeks/Days) */}
//               {["days", "weeks"].includes(store.followUpType.value) && (
//                 <TextFormField
//                   id="input-follow-up-value"
//                   label={store.followUpType.value === "days" ? "Number of Days" : "Number of Weeks"}
//                   placeholder="Enter number"
//                   field={store.followUpValue}
//                   type="number"
//                   className="lg:col-span-4"
//                 />
//               )}
              
//               {/* Date Picker */}
//               <DateFormField
//                 id="input-follow-up-date"
//                 label="Follow-up Date"
//                 placeholder="Select follow-up date"
//                 field={store.followUpDate}
//                 className="lg:col-span-4"
//                 disabled={store.followUpType.value !== "date"}
//               />
//             </>
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }