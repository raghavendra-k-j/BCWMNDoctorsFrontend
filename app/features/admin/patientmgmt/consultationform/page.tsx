// // import React, { useState, useRef, useEffect } from "react";
// // import { useParams, useNavigate, useLocation } from "react-router-dom";
// // import { Observer } from "mobx-react-lite";


// // // Import your actual components
// // import { TextFormField } from "@/ui/components/text-field/text-form-field";
// // import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// // import { DateFormField } from "@/ui/components/date-field/date-form-field";
// // import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
// // import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// // import {
// //   AdminPageHeaderBar,
// //   AdminTitleGroup,
// //   AdminActionsGroup
// // } from "@/features/shared/components/admin-containers/admin-page-header-container";
// // import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// // import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// // import { SaveButton } from "@/features/shared/components/button/save-button";
// // import { Button } from "@/ui/components/button";
// // import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
// // import { cn } from "@/ui/utils/cn";
// // import { Checkbox } from "@/ui/components/checkbox";
// // import { Label } from "@/ui/components/label";
// // import { toAppError } from "@/core/error/app-error-factory";
// // import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// // import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
// // import { Calendar, FileText, Pill, TestTube } from "lucide-react";
// // import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// // import {
// //   Dialog,
// //   DialogContent,
// //   DialogHeader,
// //   DialogTitle,
// // } from "@/ui/components/dialog";
// // import { SearchInput } from "@/ui/components/search-input";
// // import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
// // import { ConsultationFormStore } from "./store";
// // import { useSessionStore } from "@/features/session/context";
// // import { ConsultationFormContext, useConsultationFormStore } from "./context";
// // import { GenericFilterPopover } from "./fliter";
// // import { useConsultationColumns } from "./columtable";
// // import { PrescriptionSection } from "./presciption";
// // import AppointmentDetails from "./appointment";
// // import LastVisitStatus from "./lastvisit";
// // import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
// // import { reaction } from "mobx";


// // // Helper functions to build routes
// // const buildConsultationFormRoute = (patientId: string | number) => 
// //   `/admin/patients/${patientId}/consultation-form`;

// // const buildConsultationFormAddRoute = (patientId: string | number) => 
// //   `/admin/patients/${patientId}/consultation-form/add`;

// // const buildConsultationFormEditRoute = (patientId: string | number, consultationId: string) => 
// //   `/admin/patients/${patientId}/consultation-form/edit/${consultationId}`;

// // // Main component
// // export default function ConsultationFormPage() {
// //   const { patientId } = useParams<{ patientId: string }>();
// //   const location = useLocation();
// //   const storeRef = useRef<ConsultationFormStore | null>(null);
// //   const sessionStore = useSessionStore();

// //   if (!storeRef.current) {
// //     storeRef.current = new ConsultationFormStore(sessionStore);
// //   }

// //   useEffect(() => {
// //     if (!patientId || !storeRef.current) return;

// //     const store = storeRef.current;
// //     const isAddRoute = location.pathname.endsWith('/add');

// //     // Load consultations data on initial mount
// //     if (store.loadState.isInit) {
// //       store.loadConsultations(Number(patientId));
// //     }

// //     // Only handle add route, edit will be handled by store method directly
// //     if (isAddRoute) {
// //       store.enterAddMode();
// //     } else {
// //       // View mode - exit form if it's open
// //       if (store.isFormOpen) {
// //         store.exitFormMode();
// //       }
// //     }
// //   }, [patientId, location.pathname]);

// //   return (
// //     <ConsultationFormContext.Provider value={storeRef.current}>
// //       <PageInner />
// //     </ConsultationFormContext.Provider>
// //   );
// // }

// // // export default function ConsultationFormPage() {
// // //   const { patientId, consultationId } = useParams<{ 
// // //     patientId: string; 
// // //     consultationId?: string;
// // //   }>();
// // //   const location = useLocation();
// // //   const storeRef = useRef<ConsultationFormStore | null>(null);
// // //   const sessionStore = useSessionStore();

// // //   if (!storeRef.current) {
// // //     storeRef.current = new ConsultationFormStore(sessionStore);
// // //   }
// // // // In your ConsultationFormPage component, replace the useEffect with this:
// // // // useEffect(() => {
// // // //   if (!patientId || !storeRef.current) return;

// // // //   const store = storeRef.current;
// // // //   const isAddRoute = location.pathname.endsWith('/add');
// // // //   const isEditRoute = location.pathname.includes('/edit/');

// // // //   // Initialize data loading if needed
// // // //   if (store.loadState.isInit) {
// // // //     store.loadConsultations(Number(patientId));
// // // //   }

// // // //   // Handle route-based mode changes
// // // //   if (isAddRoute) {
// // // //     store.enterAddMode();
// // // //   } else if (isEditRoute && consultationId) {
// // // //     // Wait for data to load before entering edit mode
// // // //     if (store.loadState.isLoaded) {
// // // //       store.enterEditMode(consultationId);
// // // //     } else if (!store.loadState.isLoading) {
// // // //       // If not loaded and not loading, load data first
// // // //       store.loadConsultations(Number(patientId)).then(() => {
// // // //         store.enterEditMode(consultationId);
// // // //       });
// // // //     } else {
// // // //       // If loading, wait for it to complete using reaction
// // // //       const dispose = reaction(
// // // //         () => store.loadState.isLoaded,
// // // //         (isLoaded) => {
// // // //           if (isLoaded) {
// // // //             store.enterEditMode(consultationId);
// // // //             dispose(); // Clean up the reaction
// // // //           }
// // // //         },
// // // //         { fireImmediately: true }
// // // //       );
      
// // // //       // Cleanup function
// // // //       return () => dispose();
// // // //     }
// // // //   } else {
// // // //     // View mode - exit form if it's open
// // // //     if (store.isFormOpen) {
// // // //       store.exitFormMode();
// // // //     }
// // // //   }
// // // // }, [patientId, consultationId, location.pathname]);
// // // useEffect(() => {
// // //   if (!patientId || !storeRef.current) return;

// // //   const store = storeRef.current;
// // //   const isAddRoute = location.pathname.endsWith('/add');
// // //   const isEditRoute = location.pathname.includes('/edit/');

// // //   // Load consultations data on initial mount
// // //   if (store.loadState.isInit) {
// // //     store.loadConsultations(Number(patientId));
// // //   }

// // //   // Handle route-based mode changes
// // //   if (isAddRoute) {
// // //     store.enterAddMode();
// // //   } else if (isEditRoute && consultationId) {
// // //     // For edit mode, ensure data is loaded before entering edit mode
// // //     if (store.loadState.isLoaded) {
// // //       store.enterEditMode(consultationId);
// // //     } else if (!store.loadState.isLoading) {
// // //       // If data not loaded and not loading, load it first
// // //       store.loadConsultations(Number(patientId)).then(() => {
// // //         store.enterEditMode(consultationId);
// // //       });
// // //     }
// // //     // If loading, the next effect cycle will catch it when isLoaded becomes true
// // //   } else {
// // //     // View mode - exit form if it's open
// // //     if (store.isFormOpen) {
// // //       store.exitFormMode();
// // //     }
// // //   }
// // // }, [patientId, consultationId, location.pathname, storeRef.current?.loadState.isLoaded]);
// // //   // useEffect(() => {
// // //   //   if (!patientId || !storeRef.current) return;

// // //   //   const store = storeRef.current;
// // //   //   const isAddRoute = location.pathname.endsWith('/add');
// // //   //   const isEditRoute = location.pathname.includes('/edit/');

// // //   //   if (store.loadState.isInit) {
// // //   //     store.loadConsultations(Number(patientId));
// // //   //   }

// // //   //   if (isAddRoute) {
// // //   //     store.enterAddMode();
// // //   //   } else if (isEditRoute && consultationId) {
// // //   //     const checkAndEnterEdit = () => {
// // //   //       if (store.loadState.isLoaded) {
// // //   //         store.enterEditMode(consultationId);
// // //   //       } else if (!store.loadState.isLoading && !store.loadState.isError) {
// // //   //         store.loadConsultations(Number(patientId)).then(() => {
// // //   //           store.enterEditMode(consultationId);
// // //   //         });
// // //   //       }
// // //   //     };
      
// // //   //     setTimeout(checkAndEnterEdit, 100);
// // //   //   } else {
// // //   //     if (store.isFormOpen) {
// // //   //       store.exitFormMode();
// // //   //     }
// // //   //   }
// // //   // }, [patientId, consultationId, location.pathname]);

// // //   return (
// // //     <ConsultationFormContext.Provider value={storeRef.current}>
// // //       <PageInner />
// // //     </ConsultationFormContext.Provider>
// // //   );
// // // }

// // function PageInner() {
// //   const store = useConsultationFormStore();
// //   const navigate = useNavigate();
// //   const { patientId } = useParams<{ patientId: string }>();
// //   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
// //   const [viewMoreData, setViewMoreData] = useState<{
// //     title: string;
// //     content: string;
// //     visitNumber: string;
// //   } | null>(null);

// //   const handleEdit = (consultationId: string) => {
// //     if (patientId) {
// //       navigate(buildConsultationFormEditRoute(patientId, consultationId));
// //     }
// //   };

// //   const handleAddNew = () => {
// //     if (patientId) {
// //       navigate(buildConsultationFormAddRoute(patientId));
// //     }
// //   };

// //   const handleCancel = () => {
// //     if (store.hasUnsavedChanges) {
// //       setShowUnsavedChangesDialog(true);
// //     } else {
// //       navigateToList();
// //     }
// //   };

// //   const handleDiscardChanges = () => {
// //     setShowUnsavedChangesDialog(false);
// //     store.resetForm();
// //     navigateToList();
// //   };

// //   const navigateToList = () => {
// //     if (patientId) {
// //       navigate(buildConsultationFormRoute(patientId));
// //     }
// //   };

// //   const handleSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     const success = await store.saveConsultation();
// //     if (success !== false) {
// //       navigateToList();
// //     }
// //   };

// //   const handleRetry = () => {
// //     if (store.currentPatientId) {
// //       store.loadConsultations(store.currentPatientId);
// //     }
// //   };

// //   const handleViewMore = (data: {
// //     title: string;
// //     content: string;
// //     visitNumber: string;
// //   }) => {
// //     setViewMoreData(data);
// //   };

// //   return (
// //     <AdminFixedMain asChild>
// //       <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
// //         <AdminPageHeaderBar>
// //           <AdminTitleGroup>
// //             <Observer>
// //               {() => (
// //                 <>
// //                   {store.isViewMode && (
// //                     <AdminPageCrumb title="Consultation History" variant="active" icon={FileText} />
// //                   )}
                  
// //                   {store.isAddMode && (
// //                     <AdminPageCrumb title="Add Consultation" variant="active" icon={FileText} />
// //                   )}
                  
// //                   {store.isEditMode && (
// //                     <AdminPageCrumb title="Edit Consultation" variant="active" icon={FileText} />
// //                   )}
// //                 </>
// //               )}
// //             </Observer>
// //           </AdminTitleGroup>

// //           <Observer>
// //             {() => {
// //               if (store.isFormOpen) {
// //                 return (
// //                   <AdminActionsGroup>
// //                     <Button 
// //                       variant="outline"
// //                       type="button"
// //                       onClick={handleCancel}
// //                       disabled={store.submitState.isLoading}
// //                     >
// //                       Cancel
// //                     </Button>

// //                     <SaveButton
// //                       text={
// //                         store.submitState.isLoading
// //                           ? "Saving..."
// //                           : store.isEditMode
// //                           ? "Update Consultation"
// //                           : "Save Consultation"
// //                       }
// //                       type="submit"
// //                       loading={store.submitState.isLoading}
// //                       disabled={store.submitState.isLoading}
// //                     />
// //                   </AdminActionsGroup>
// //                 );
// //               }

// //               return (
// //                 <AdminActionsGroup className="flex-1 justify-end">
// //                   <SearchInput
// //                     className="w-full max-w-sm"
// //                     placeholder="Search by doctor name..."
// //                     onTextChanged={(text) => store.changeSearchQuery(text)}
// //                   />
// //                   <GenericFilterPopover
// //                     store={store}
// //                     filterConfig={{
// //                       enableDate: true,
// //                     }}
// //                   />

// //                   <Button
// //                     variant="default"
// //                     onClick={handleAddNew}
// //                   >
// //                     Add Consultation
// //                   </Button>
// //                 </AdminActionsGroup>
// //               );
// //             }}
// //           </Observer>
// //         </AdminPageHeaderBar>

// //         <AdminScrollableContainer>
// //           <Observer>
// //             {() =>
// //               store.loadState.isLoading ? (
// //                 <div className="flex justify-center items-center h-64">
// //                   <p className="text-slate-500">Loading...</p>
// //                 </div>
// //               ) : store.isFormOpen ? (
// //                 <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
// //                   <ConsultationFormContent />
// //                 </UnsavedChangesGuard>
// //               ) : (
// //                 <ConsultationTableContent 
// //                   handleEdit={handleEdit}
// //                   handleRetry={handleRetry}
// //                   handleViewMore={handleViewMore}
// //                 />
// //               )
// //             }
// //           </Observer>
// //         </AdminScrollableContainer>

// //         <ConfirmationDialog
// //           open={showUnsavedChangesDialog}
// //           onOpenChange={setShowUnsavedChangesDialog}
// //           title="Leave without saving?"
// //           description="Your unsaved changes will be lost. Are you sure you want to leave?"
// //           confirmLabel="Leave without Saving"
// //           cancelLabel="Stay on Page"
// //           onConfirm={handleDiscardChanges}
// //           variant="destructive"
// //         />

// //         <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
// //           <DialogContent className="max-w-2xl">
// //             <DialogHeader>
// //               <DialogTitle>
// //                 {viewMoreData?.title}
// //                 {viewMoreData?.visitNumber && (
// //                   <span className="text-sm text-muted-foreground ml-2">
// //                     (Visit #{viewMoreData.visitNumber})
// //                   </span>
// //                 )}
// //               </DialogTitle>
// //             </DialogHeader>
// //             <div className="mt-4 p-4 bg-muted/50 rounded-md max-h-[60vh] overflow-y-auto">
// //               <p className="whitespace-pre-wrap">{viewMoreData?.content}</p>
// //             </div>
// //             <div className="flex justify-end mt-4">
// //               <Button
// //                 variant="outline"
// //                 onClick={() => setViewMoreData(null)}
// //               >
// //                 Close
// //               </Button>
// //             </div>
// //           </DialogContent>
// //         </Dialog>
// //       </form>
// //     </AdminFixedMain>
// //   );
// // }

// // // Table component
// // function ConsultationTableContent({ 
// //   handleEdit,
// //   handleRetry,
// //   handleViewMore
// // }: {
// //   handleEdit: (consultationId: string) => void;
// //   handleRetry: () => void;
// //   handleViewMore: (data: {
// //     title: string;
// //     content: string;
// //     visitNumber: string;
// //   }) => void;
// // }) {
// //   const store = useConsultationFormStore();
  
// //   const columns = useConsultationColumns({
// //     onEdit: handleEdit, 
// //     store,
// //     onViewMore: handleViewMore
// //   });

// //   return (
// //     <AdminDataTableContainer>
// //       <Observer>
// //         {() => (
// //           <DataTable
// //             columns={columns}
// //             isInit={() => false}
// //             isLoading={() => store.loadState.isLoading}
// //             isError={() => store.loadState.isError}
// //             isLoaded={() => store.loadState.isLoaded}
// //             getError={() => store.loadState.error}
// //             getData={() => store.consultations}
// //             errorRenderFn={(error) => {
// //               const appError = toAppError(error);
// //               return (
// //                 <DataTableError
// //                   message={appError.message}
// //                   description={appError.description}
// //                   retryOptions={{ onRetry: handleRetry }}
// //                 />
// //               );
// //             }}
// //             emptyRenderFn={() => (
// //               <DataTableEmpty description="No consultation records found. Click 'Add Consultation' to create a new record." />
// //             )}
// //           />
// //         )}
// //       </Observer>

// //       <Observer>
// //         {() => store.loadState.isLoaded ? (
// //           <DataTableFooter
// //             currentPage={store.currentPage}
// //             pageSize={store.pageSize}
// //             totalItems={store.totalItems}
// //             onPageChange={(page) => store.changePage(page)}
// //             onPageSizeChange={(size) => store.changePageSize(size)}
// //           />
// //         ) : null}
// //       </Observer>
// //     </AdminDataTableContainer>
// //   );
// // }

// // export function ConsultationFormContent() {
  
// //   const [activeTab, setActiveTab] = useState<'form' | 'prescriptions'|'TestsScansSection'|'Nextappointment'>('form');

// //   return (
// //     <AdminFixedContainer>
// //       {/* Fixed Tabs Navigation */}
// //       <div className="bg-white  shadow-sm mb-4">
// //         <nav className="flex">
// //           <button
// //             type="button"
// //             onClick={() => setActiveTab('form')}
// //             className={cn(
// //               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
// //               activeTab === 'form'
// //                 ? "border-primary text-primary"
// //                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
// //             )}
// //           >
// //             <FileText className="w-4 h-4" />
// //             Visit Form
// //           </button>
// //           <button
// //             type="button"
// //             onClick={() => setActiveTab('TestsScansSection')}
// //             className={cn(
// //               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
// //               activeTab === 'TestsScansSection'
// //                 ? "border-primary text-primary"
// //                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
// //             )}
// //           >
// //             <TestTube className="w-4 h-4" />
// //             Labs/Scans
// //           </button>
          
// //           <button
// //             type="button"
// //             onClick={() => setActiveTab('prescriptions')}
// //             className={cn(
// //               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
// //               activeTab === 'prescriptions'
// //                 ? "border-primary text-primary"
// //                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
// //             )}
// //           >
// //             <Pill className="w-4 h-4" />
// //             Prescriptions
// //           </button>
// //           <button
// //             type="button"
// //             onClick={() => setActiveTab('Nextappointment')}
// //             className={cn(
// //               "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
// //               activeTab === 'Nextappointment'
// //                 ? "border-primary text-primary"
// //                 : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
// //             )}
// //           >
// //             <Calendar className="w-4 h-4" />
// //             Next Appointment
// //           </button>
// //         </nav>
// //       </div>

// //       {/* Tab Content - Visit Form with Fixed Height Scrollable Panels */}
// //       {activeTab === 'form' && (
// //         <div className="p-6">
// //           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
// //             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-2">
// //               {/* <div className="h-[calc(100vh-280px)] overflow-y-auto"> */}
// //               {/* <FormCard className="divide-y divide-default h-[calc(100vh-280px)] overflow-y-auto" > */}
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
// //                 <VisitInformationSection />
// //                 <PatientComplaintsSection />
// //                 <ClinicalAssessmentSection />
// //               </FormCard>
        
// //               </div>
           

// //             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-1">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
// //                 <AppointmentDetails />
// //                 {/* <LastVisitStatus /> */}
   

// //                 <LastVisitStatus
// //                 //  patientId={1001202511272} visitId={1}
// //                   />

// //               </FormCard>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {activeTab === 'TestsScansSection' && (
// //          <div className="p-6">
// //           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
// //             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-2">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
// //                 <TestsScansSection />
// //               </FormCard>
        
// //               </div>
           

// //             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-1">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
// //                 <AppointmentDetails />
// //                 <LastVisitStatus/>
// //               </FormCard>
// //             </div>
// //           </div>
// //         </div>
// //         // <AdminScrollableContainer className="p-6">
// //         //   <FormCard className="divide-y divide-default">
// //         //     <TestsScansSection />
// //         //   </FormCard>
// //         // </AdminScrollableContainer>
// //       )}

// //       {activeTab === 'prescriptions' && (
// //          <div className="p-6">
// //           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
// //             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-2">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
// //                 <PrescriptionSection />
// //               </FormCard>
        
// //               </div>
           

// //             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-1">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
// //                 <AppointmentDetails />
// //                 <LastVisitStatus  />
// //               </FormCard>
// //             </div>
// //           </div>
// //         </div>
// //         // <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
// //         //     <div className="lg:col-span-2">
// //         //     <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
// //         //        <PrescriptionSection />
// //         //     </FormCard>
// //         //     </div>
// //         //     </div>
// //         // <AdminScrollableContainer className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
          
// //         //   <PrescriptionSection />
// //         // </AdminScrollableContainer>
// //       )}

// //       {activeTab === 'Nextappointment' && (
// //         // <AdminScrollableContainer className="p-6">
// //         //   <FormCard className="divide-y divide-default">
// //         //     <FollowUpSection />
// //         //   </FormCard>
// //         // </AdminScrollableContainer>
// //          <div className="p-6">
// //           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
// //             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-2">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
// //                 <DetailPanelCard><FollowUpSection /></DetailPanelCard>
            
// //               </FormCard>
        
// //               </div>
           

// //             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
// //             <div className="lg:col-span-1">
// //               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
// //                 <AppointmentDetails />
// //                 <LastVisitStatus />
// //               </FormCard>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </AdminFixedContainer>
// //   );
// // }

// // // Visit Information Section
// // function VisitInformationSection() {
// //   const store = useConsultationFormStore();
  
// //   return (
// //     <FormCardSection>
// //       <FormSectionHeader>
// //         <FormSectionTitle>Visit Information</FormSectionTitle>
// //       </FormSectionHeader>
      
// //       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
// //         <Observer>
// //           {() => (
// //             <>
// //               <TextFormField
// //                 id="input-visit-number"
// //                 label="Visit Number"
// //                 placeholder="Enter visit number"
// //                 field={store.visitNumber}
// //                 required
// //                 className="lg:col-span-4"
// //               />
              
// //               <TextFormField
// //                 id="input-visit-type"
// //                 label="Visit Type"
// //                 placeholder="Visit type"
// //                 field={store.visitType}
// //                 // disabled
// //                 className="lg:col-span-4"
// //               />
              
// //               <TextFormField
// //                 id="input-seen-by"
// //                 label="Seen By (Doctor)"
// //                 placeholder="Enter doctor name"
// //                 field={store.seenBy}
// //                 required
// //                 className="lg:col-span-4"
// //               />
// //             </>
// //           )}
// //         </Observer>
// //       </FormSectionContent>
// //     </FormCardSection>
// //   );
// // }

// // // Patient Complaints & Symptoms Section
// // function PatientComplaintsSection() {
// //   const store = useConsultationFormStore();
  
// //   return (
// //     <FormCardSection>
// //       <FormSectionHeader>
// //         <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
// //       </FormSectionHeader>
      
// //       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
// //         <Observer>
// //           {() => (
// //             <>
// //               <TextareaFormField
// //                 id="input-chief-complaints"
// //                 label="Chief Complaints"
// //                 placeholder="Enter chief complaints"
// //                 field={store.chiefComplaints}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
              
// //               <TextareaFormField
// //                 id="input-symptoms"
// //                 label="Symptoms"
// //                 placeholder="Enter symptoms"
// //                 field={store.symptoms}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
// //             </>
// //           )}
// //         </Observer>
// //       </FormSectionContent>
// //     </FormCardSection>
// //   );
// // }

// // // Clinical Assessment Section
// // function ClinicalAssessmentSection() {
// //   const store = useConsultationFormStore();
  
// //   return (
// //     <FormCardSection>
// //       <FormSectionHeader>
// //         <FormSectionTitle>Clinical Assessment</FormSectionTitle>
// //       </FormSectionHeader>
      
// //       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
// //         <Observer>
// //           {() => (
// //             <>
// //               <TextareaFormField
// //                 id="input-diagnosis"
// //                 label="Diagnosis"
// //                 placeholder="Enter diagnosis"
// //                 field={store.diagnosis}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
              
// //               <TextareaFormField
// //                 id="input-risks"
// //                 label="Risks"
// //                 placeholder="Enter risks"
// //                 field={store.risks}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
              
// //               <TextareaFormField
// //                 id="input-plan-of-management"
// //                 label="Plan of Management"
// //                 placeholder="Enter plan of management"
// //                 field={store.planOfManagement}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
              
// //               <div className="lg:col-span-6 space-y-2">
// //                 <TextareaFormField
// //                   id="input-doctor-notes"
// //                   label="Doctor Notes"
// //                   placeholder="Enter additional observations"
// //                   field={store.doctorNotes}
// //                   rows={4}
// //                 />

// //                 <div className="flex items-center gap-2">
// //                   <Checkbox
// //                     id="visible-to-patient"
// //                     checked={store.visibleToPatient.value}
// //                     disabled={store.isVisibleToPatientDisabled}
// //                     onCheckedChange={(checked) => {
// //                       store.visibleToPatient.set(!!checked);
// //                       store.visibleToPatient.validate();
// //                     }}
// //                   />
// //                   <Label 
// //                     htmlFor="visible-to-patient" 
// //                     className={cn(
// //                       "text-sm cursor-pointer",
// //                       store.isVisibleToPatientDisabled && "opacity-50 cursor-not-allowed"
// //                     )}
// //                   >
// //                     Visible to patient
// //                     {store.isVisibleToPatientDisabled && (
// //                       <span className="text-xs text-muted-foreground ml-1">
// //                         (Fill Doctor Notes first)
// //                       </span>
// //                     )}
// //                   </Label>
// //                 </div>
                
// //                 {store.visibleToPatient.error && (
// //                   <p className="text-sm text-destructive mt-1">
// //                     {store.visibleToPatient.error}
// //                   </p>
// //                 )}
// //               </div>
// //             </>
// //           )}
// //         </Observer>
// //       </FormSectionContent>
// //     </FormCardSection>
// //   );
// // }

// // // Tests & Scans Section
// // function TestsScansSection() {
// //   const store = useConsultationFormStore();
  
// //   return (
// //     <FormCardSection>
// //       <FormSectionHeader>
// //         <FormSectionTitle>Tests & Scans</FormSectionTitle>
// //       </FormSectionHeader>
      
// //       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
// //         <Observer>
// //           {() => (
// //             <>
// //               <TextareaFormField
// //                 id="input-lab-tests"
// //                 label="Lab Tests Prescribed"
// //                 placeholder="Enter lab tests prescribed"
// //                 field={store.labTests}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
              
// //               <TextareaFormField
// //                 id="input-scans-imaging"
// //                 label="Scans/Imaging Prescribed"
// //                 placeholder="Enter scans/imaging prescribed"
// //                 field={store.scansImaging}
// //                 rows={4}
// //                 className="lg:col-span-6"
// //               />
// //             </>
// //           )}
// //         </Observer>
// //       </FormSectionContent>
// //     </FormCardSection>
// //   );
// // }

// // // Follow-Up Section
// // function FollowUpSection() {
// //   const store = useConsultationFormStore();
  
// //   return (
// //     <FormCardSection>
// //       <FormSectionHeader>
// //         <FormSectionTitle>Follow-Up</FormSectionTitle>
// //       </FormSectionHeader>
      
// //       <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
// //         <Observer>
// //           {() => (
// //             <DateFormField
// //               id="input-follow-up-date"
// //               label="Follow-up Date"
// //               placeholder="Select follow-up date"
// //               field={store.followUpDate}
// //               className="lg:col-span-4"
// //             />
// //           )}
// //         </Observer>
// //       </FormSectionContent>
// //     </FormCardSection>
// //   );
// // }
// import React, { useState, useRef, useEffect } from "react";
// import { useParams, useNavigate, useLocation } from "react-router-dom";
// import { Observer } from "mobx-react-lite";

// // Import your actual components
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import { DateFormField } from "@/ui/components/date-field/date-form-field";
// import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//   AdminPageHeaderBar,
//   AdminTitleGroup,
//   AdminActionsGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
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
// import AppointmentDetails from "./appointment";
// import LastVisitStatus from "./lastvisit";
// import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

// // Helper functions to build routes
// const buildConsultationFormRoute = (patientId: string | number) => 
//   `/admin/patients/${patientId}/consultation-form`;

// const buildConsultationFormAddRoute = (patientId: string | number) => 
//   `/admin/patients/${patientId}/consultation-form/add`;

// // Main component
// export default function ConsultationFormPage() {
//   const { patientId } = useParams<{ patientId: string }>();
//   const location = useLocation();
//   const storeRef = useRef<ConsultationFormStore | null>(null);
//   const sessionStore = useSessionStore();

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
//   const { patientId } = useParams<{ patientId: string }>();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
//   const [viewMoreData, setViewMoreData] = useState<{
//     title: string;
//     content: string;
//     visitNumber: string;
//   } | null>(null);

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

//   const handleCancel = () => {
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

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const success = await store.saveConsultation();
//     if (success !== false) {
//       navigateToList();
//     }
//   };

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
//           </AdminTitleGroup>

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

//                     <SaveButton
//                       text={
//                         store.submitState.isLoading
//                           ? "Saving..."
//                           : store.isEditMode
//                           ? "Update Consultation"
//                           : "Save Consultation"
//                       }
//                       type="submit"
//                       loading={store.submitState.isLoading}
//                       disabled={store.submitState.isLoading}
//                     />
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

//                   <Button
//                     variant="default"
//                     onClick={handleAddNew}
//                   >
//                     Add Consultation
//                   </Button>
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
  
//   const columns = useConsultationColumns({
//     onEdit: handleEdit, 
//     store,
//     onViewMore: handleViewMore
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
  
//   const [activeTab, setActiveTab] = useState<'form' | 'prescriptions'|'TestsScansSection'|'Nextappointment'>('form');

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
//       {activeTab === 'form' && (
//         <div className="p-6">
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//             {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-2">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
//                 <VisitInformationSection />
//                 <PatientComplaintsSection />
//                 <ClinicalAssessmentSection />
//               </FormCard>
//             </div>
           
//             {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
//             <div className="lg:col-span-1">
//               <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
//                 <AppointmentDetails />
//                 <LastVisitStatus />
//               </FormCard>
//             </div>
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
//                 <AppointmentDetails />
//                 <LastVisitStatus/>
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
//                 <AppointmentDetails />
//                 <LastVisitStatus  />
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
//                 <AppointmentDetails />
//                 <LastVisitStatus />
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
//                 className="lg:col-span-4"
//               />
              
//               <TextFormField
//                 id="input-visit-type"
//                 label="Visit Type"
//                 placeholder="Visit type"
//                 field={store.visitType}
//                 className="lg:col-span-4"
//               />
              
//               <TextFormField
//                 id="input-seen-by"
//                 label="Seen By (Doctor)"
//                 placeholder="Enter doctor name"
//                 field={store.seenBy}
//                 required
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
              
//               <div className="lg:col-span-6 space-y-2">
//                 <TextareaFormField
//                   id="input-doctor-notes"
//                   label="Doctor Notes"
//                   placeholder="Enter additional observations"
//                   field={store.doctorNotes}
//                   rows={4}
//                 />

//                 <div className="flex items-center gap-2">
//                   <Checkbox
//                     id="visible-to-patient"
//                     checked={store.visibleToPatient.value}
//                     disabled={store.isVisibleToPatientDisabled}
//                     onCheckedChange={(checked) => {
//                       store.visibleToPatient.set(!!checked);
//                       store.visibleToPatient.validate();
//                     }}
//                   />
//                   <Label 
//                     htmlFor="visible-to-patient" 
//                     className={cn(
//                       "text-sm cursor-pointer",
//                       store.isVisibleToPatientDisabled && "opacity-50 cursor-not-allowed"
//                     )}
//                   >
//                     Visible to patient
//                     {store.isVisibleToPatientDisabled && (
//                       <span className="text-xs text-muted-foreground ml-1">
//                         (Fill Doctor Notes first)
//                       </span>
//                     )}
//                   </Label>
//                 </div>
                
//                 {store.visibleToPatient.error && (
//                   <p className="text-sm text-destructive mt-1">
//                     {store.visibleToPatient.error}
//                   </p>
//                 )}
//               </div>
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
//             <DateFormField
//               id="input-follow-up-date"
//               label="Follow-up Date"
//               placeholder="Select follow-up date"
//               field={store.followUpDate}
//               className="lg:col-span-4"
//             />
//           )}
//         </Observer>
//       </FormSectionContent>
//     </FormCardSection>
//   );
// }
import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Observer } from "mobx-react-lite";

// Import your actual components
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { cn } from "@/ui/utils/cn";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { toAppError } from "@/core/error/app-error-factory";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { Calendar, FileText, Pill, TestTube } from "lucide-react";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { SearchInput } from "@/ui/components/search-input";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { ConsultationFormStore } from "./store";
import { useSessionStore } from "@/features/session/context";
import { ConsultationFormContext, useConsultationFormStore } from "./context";
import { GenericFilterPopover } from "./fliter";
import { useConsultationColumns } from "./columtable";
import { PrescriptionSection } from "./presciption";
import AppointmentDetails from "./appointment";
import LastVisitStatus from "./lastvisit";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";

// Helper functions to build routes
const buildConsultationFormRoute = (patientId: string | number) => 
  `/admin/patients/${patientId}/consultation-form`;

const buildConsultationFormAddRoute = (patientId: string | number) => 
  `/admin/patients/${patientId}/consultation-form/add`;

// Main component
export default function ConsultationFormPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const location = useLocation();
  const storeRef = useRef<ConsultationFormStore | null>(null);
  const sessionStore = useSessionStore();

  if (!storeRef.current) {
    storeRef.current = new ConsultationFormStore(sessionStore);
  }

  useEffect(() => {
    if (!patientId || !storeRef.current) return;

    const store = storeRef.current;
    const isAddRoute = location.pathname.endsWith('/add');
    const isBaseRoute = location.pathname === buildConsultationFormRoute(patientId);

    console.log("Route changed:", {
      pathname: location.pathname,
      isAddRoute,
      isBaseRoute,
      currentMode: store.mode
    });

    // Load consultations data on initial mount
    if (store.loadState.isInit) {
      store.loadConsultations(Number(patientId));
    }

    // Handle route-based mode changes
    if (isAddRoute) {
      if (!store.isAddMode) {
        store.enterAddMode();
      }
    } else if (isBaseRoute) {
      // View mode - exit form if it's open
      if (store.isFormOpen) {
        console.log("Exiting form mode due to navigation to base route");
        store.exitFormMode();
      }
    }
  }, [patientId, location.pathname]);

  return (
    <ConsultationFormContext.Provider value={storeRef.current}>
      <PageInner />
    </ConsultationFormContext.Provider>
  );
}

function PageInner() {
  const store = useConsultationFormStore();
  const navigate = useNavigate();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
  const [viewMoreData, setViewMoreData] = useState<{
    title: string;
    content: string;
    visitNumber: string;
  } | null>(null);

  const handleEdit = (consultationId: string) => {
    console.log("handleEdit called with consultationId:", consultationId);
    // Just call the store method directly, no navigation
    store.enterEditMode(consultationId);
  };

  const handleAddNew = () => {
    if (patientId) {
      navigate(buildConsultationFormAddRoute(patientId));
    }
  };

  const handleCancel = () => {
    if (store.hasUnsavedChanges) {
      setShowUnsavedChangesDialog(true);
    } else {
      // Exit form mode and navigate
      store.exitFormMode();
      navigateToList();
    }
  };

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    store.exitFormMode();
    store.resetForm();
    navigateToList();
  };

  const navigateToList = () => {
    if (patientId) {
      console.log("Navigating to list view:", buildConsultationFormRoute(patientId));
      // Always navigate to base consultation form route
      navigate(buildConsultationFormRoute(patientId));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("=== Form Submit Handler Called ===");
    console.log("Current mode:", store.mode);
    console.log("Is Add Mode:", store.isAddMode);
    console.log("Is Edit Mode:", store.isEditMode);
    
    const success = await store.saveConsultation();
    console.log("Save result:", success);
    
    if (success !== false) {
      console.log("Save successful, navigating to list");
      navigateToList();
    } else {
      console.log("Save failed, staying on form");
    }
  };

  const handleRetry = () => {
    if (store.currentPatientId) {
      store.loadConsultations(store.currentPatientId);
    }
  };

  const handleViewMore = (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => {
    setViewMoreData(data);
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <Observer>
              {() => (
                <>
                  {store.isViewMode && (
                    <AdminPageCrumb title="Consultation History" variant="active" icon={FileText} />
                  )}
                  
                  {store.isAddMode && (
                    <AdminPageCrumb title="Add Consultation" variant="active" icon={FileText} />
                  )}
                  
                  {store.isEditMode && (
                    <AdminPageCrumb title="Edit Consultation" variant="active" icon={FileText} />
                  )}
                </>
              )}
            </Observer>
          </AdminTitleGroup>

          <Observer>
            {() => {
              if (store.isFormOpen) {
                return (
                  <AdminActionsGroup>
                    <Button 
                      variant="outline"
                      type="button"
                      onClick={handleCancel}
                      disabled={store.submitState.isLoading}
                    >
                      Cancel
                    </Button>

                    <SaveButton
                      text={
                        store.submitState.isLoading
                          ? "Saving..."
                          : store.isEditMode
                          ? "Update Consultation"
                          : "Save Consultation"
                      }
                      type="submit"
                      loading={store.submitState.isLoading}
                      disabled={store.submitState.isLoading}
                    />
                  </AdminActionsGroup>
                );
              }

              return (
                <AdminActionsGroup className="flex-1 justify-end">
                  <SearchInput
                    className="w-full max-w-sm"
                    placeholder="Search by doctor name..."
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                  />
                  <GenericFilterPopover
                    store={store}
                    filterConfig={{
                      enableDate: true,
                    }}
                  />

                  <Button
                    variant="default"
                    onClick={handleAddNew}
                  >
                    Add Consultation
                  </Button>
                </AdminActionsGroup>
              );
            }}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer>
          <Observer>
            {() =>
              store.loadState.isLoading ? (
                <div className="flex justify-center items-center h-64">
                  <p className="text-slate-500">Loading...</p>
                </div>
              ) : store.isFormOpen ? (
                <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                  <ConsultationFormContent />
                </UnsavedChangesGuard>
              ) : (
                <ConsultationTableContent 
                  handleEdit={handleEdit}
                  handleRetry={handleRetry}
                  handleViewMore={handleViewMore}
                />
              )
            }
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title="Leave without saving?"
          description="Your unsaved changes will be lost. Are you sure you want to leave?"
          confirmLabel="Leave without Saving"
          cancelLabel="Stay on Page"
          onConfirm={handleDiscardChanges}
          variant="destructive"
        />

        <Dialog open={!!viewMoreData} onOpenChange={() => setViewMoreData(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {viewMoreData?.title}
                {viewMoreData?.visitNumber && (
                  <span className="text-sm text-muted-foreground ml-2">
                    (Visit #{viewMoreData.visitNumber})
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
      </form>
    </AdminFixedMain>
  );
}

// Table component
function ConsultationTableContent({ 
  handleEdit,
  handleRetry,
  handleViewMore
}: {
  handleEdit: (consultationId: string) => void;
  handleRetry: () => void;
  handleViewMore: (data: {
    title: string;
    content: string;
    visitNumber: string;
  }) => void;
}) {
  const store = useConsultationFormStore();
  
  const columns = useConsultationColumns({
    onEdit: handleEdit, 
    store,
    onViewMore: handleViewMore
  });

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
            getError={() => store.loadState.error}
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
              <DataTableEmpty description="No consultation records found. Click 'Add Consultation' to create a new record." />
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

export function ConsultationFormContent() {
  
  const [activeTab, setActiveTab] = useState<'form' | 'prescriptions'|'TestsScansSection'|'Nextappointment'>('form');

  return (
    <AdminFixedContainer>
      {/* Fixed Tabs Navigation */}
      <div className="bg-white shadow-sm mb-4">
        <nav className="flex">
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
          <button
            type="button"
            onClick={() => setActiveTab('Nextappointment')}
            className={cn(
              "flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors",
              activeTab === 'Nextappointment'
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            <Calendar className="w-4 h-4" />
            Next Appointment
          </button>
        </nav>
      </div>

      {/* Tab Content - Visit Form with Fixed Height Scrollable Panels */}
      {activeTab === 'form' && (
        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <VisitInformationSection />
                <PatientComplaintsSection />
                <ClinicalAssessmentSection />
              </FormCard>
            </div>
           
            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails />
                <LastVisitStatus />
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'TestsScansSection' && (
         <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <TestsScansSection />
              </FormCard>
            </div>
           
            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails />
                <LastVisitStatus/>
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'prescriptions' && (
         <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <PrescriptionSection />
              </FormCard>
            </div>
           
            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails />
                <LastVisitStatus  />
              </FormCard>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Nextappointment' && (
         <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* LEFT SIDE FORM — Fixed Height with Scrollbar */}
            <div className="lg:col-span-2">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto scrollbar-hide">
                <DetailPanelCard><FollowUpSection /></DetailPanelCard>
              </FormCard>
            </div>
           
            {/* RIGHT SIDE FIXED PANEL — Fixed Height with Scrollbar */}
            <div className="lg:col-span-1">
              <FormCard className="h-[calc(100vh-280px)] overflow-y-auto">
                <AppointmentDetails />
                <LastVisitStatus />
              </FormCard>
            </div>
          </div>
        </div>
      )}
    </AdminFixedContainer>
  );
}

// Visit Information Section
function VisitInformationSection() {
  const store = useConsultationFormStore();
  
  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Visit Information</FormSectionTitle>
      </FormSectionHeader>
      
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <Observer>
          {() => (
            <>
              <TextFormField
                id="input-visit-number"
                label="Visit Number"
                placeholder="Enter visit number"
                field={store.visitNumber}
                required
                className="lg:col-span-4"
              />
              
              <TextFormField
                id="input-visit-type"
                label="Visit Type"
                placeholder="Visit type"
                field={store.visitType}
                className="lg:col-span-4"
              />
              
              <TextFormField
                id="input-seen-by"
                label="Seen By (Doctor)"
                placeholder="Enter doctor name"
                field={store.seenBy}
                required
                className="lg:col-span-4"
              />
            </>
          )}
        </Observer>
      </FormSectionContent>
    </FormCardSection>
  );
}

// Patient Complaints & Symptoms Section
function PatientComplaintsSection() {
  const store = useConsultationFormStore();
  
  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Patient Complaints & Symptoms</FormSectionTitle>
      </FormSectionHeader>
      
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <Observer>
          {() => (
            <>
              <TextareaFormField
                id="input-chief-complaints"
                label="Chief Complaints"
                placeholder="Enter chief complaints"
                field={store.chiefComplaints}
                rows={4}
                className="lg:col-span-6"
              />
              
              <TextareaFormField
                id="input-symptoms"
                label="Symptoms"
                placeholder="Enter symptoms"
                field={store.symptoms}
                rows={4}
                className="lg:col-span-6"
              />
            </>
          )}
        </Observer>
      </FormSectionContent>
    </FormCardSection>
  );
}

// Clinical Assessment Section
function ClinicalAssessmentSection() {
  const store = useConsultationFormStore();
  
  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Clinical Assessment</FormSectionTitle>
      </FormSectionHeader>
      
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <Observer>
          {() => (
            <>
              <TextareaFormField
                id="input-diagnosis"
                label="Diagnosis"
                placeholder="Enter diagnosis"
                field={store.diagnosis}
                rows={4}
                className="lg:col-span-6"
              />
              
              <TextareaFormField
                id="input-risks"
                label="Risks"
                placeholder="Enter risks"
                field={store.risks}
                rows={4}
                className="lg:col-span-6"
              />
              
              <TextareaFormField
                id="input-plan-of-management"
                label="Plan of Management"
                placeholder="Enter plan of management"
                field={store.planOfManagement}
                rows={4}
                className="lg:col-span-6"
              />
              
              <div className="lg:col-span-6 space-y-2">
                <TextareaFormField
                  id="input-doctor-notes"
                  label="Doctor Notes"
                  placeholder="Enter additional observations"
                  field={store.doctorNotes}
                  rows={4}
                />

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="visible-to-patient"
                    checked={store.visibleToPatient.value}
                    disabled={store.isVisibleToPatientDisabled}
                    onCheckedChange={(checked) => {
                      store.visibleToPatient.set(!!checked);
                      store.visibleToPatient.validate();
                    }}
                  />
                  <Label 
                    htmlFor="visible-to-patient" 
                    className={cn(
                      "text-sm cursor-pointer",
                      store.isVisibleToPatientDisabled && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    Visible to patient
                    {store.isVisibleToPatientDisabled && (
                      <span className="text-xs text-muted-foreground ml-1">
                        (Fill Doctor Notes first)
                      </span>
                    )}
                  </Label>
                </div>
                
                {store.visibleToPatient.error && (
                  <p className="text-sm text-destructive mt-1">
                    {store.visibleToPatient.error}
                  </p>
                )}
              </div>
            </>
          )}
        </Observer>
      </FormSectionContent>
    </FormCardSection>
  );
}

// Tests & Scans Section
function TestsScansSection() {
  const store = useConsultationFormStore();
  
  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Tests & Scans</FormSectionTitle>
      </FormSectionHeader>
      
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <Observer>
          {() => (
            <>
              <TextareaFormField
                id="input-lab-tests"
                label="Lab Tests Prescribed"
                placeholder="Enter lab tests prescribed"
                field={store.labTests}
                rows={4}
                className="lg:col-span-6"
              />
              
              <TextareaFormField
                id="input-scans-imaging"
                label="Scans/Imaging Prescribed"
                placeholder="Enter scans/imaging prescribed"
                field={store.scansImaging}
                rows={4}
                className="lg:col-span-6"
              />
            </>
          )}
        </Observer>
      </FormSectionContent>
    </FormCardSection>
  );
}

// Follow-Up Section
function FollowUpSection() {
  const store = useConsultationFormStore();
  
  return (
    <FormCardSection>
      <FormSectionHeader>
        <FormSectionTitle>Follow-Up</FormSectionTitle>
      </FormSectionHeader>
      
      <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
        <Observer>
          {() => (
            <DateFormField
              id="input-follow-up-date"
              label="Follow-up Date"
              placeholder="Select follow-up date"
              field={store.followUpDate}
              className="lg:col-span-4"
            />
          )}
        </Observer>
      </FormSectionContent>
    </FormCardSection>
  );
}