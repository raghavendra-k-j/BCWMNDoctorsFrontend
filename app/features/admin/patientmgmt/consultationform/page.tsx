// import { useState, useRef, useEffect } from "react";
// import { useParams } from "react-router-dom";
// import { Observer } from "mobx-react-lite";
// import { ConsultationFormStore } from "./store";
// import { ConsultationFormContext, useConsultationFormStore } from "./context";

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
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { Button } from "@/ui/components/button";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
//   DetailPanelHeader,
//   DetailPanelTitle
// } from "@/features/shared/components/card/detail-panel-card";
// import { cn } from "@/ui/utils/cn";
// import { Checkbox } from "@/ui/components/checkbox";
// import { Label } from "@/ui/components/label";
// import { toAppError } from "@/core/error/app-error-factory";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
// import { FileText } from "lucide-react";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/ui/components/dialog";
// import { useConsultationColumns } from "./columtable";
// import LastVisitStatus from "./lastvisit";
// import AppointmentDetails from "./appointment";
// import { SearchInput } from "@/ui/components/search-input";
// import { useSessionStore } from "@/features/session/context";
// import { GenericFilterPopover } from "./fliter";
// import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";

// // Main component
// export default function ConsultationFormPage() {
//   const { patientId } = useParams<{ patientId: string }>();
//   const storeRef = useRef<ConsultationFormStore | null>(null);
//   const sessionStore = useSessionStore();

//   if (!storeRef.current) {
//     storeRef.current = new ConsultationFormStore(sessionStore);
//   }

//   useEffect(() => {
//     if (patientId && storeRef.current) {
//       storeRef.current.loadConsultations(Number(patientId));
//     }
//   }, [patientId]);

//   return (
//     <ConsultationFormContext.Provider value={storeRef.current}>
//       <PageInner />
//     </ConsultationFormContext.Provider>
//   );
// }

// function PageInner() {
//   const store = useConsultationFormStore();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
//   const [viewMoreData, setViewMoreData] = useState<{
//     title: string;
//     content: string;
//     visitNumber: string;
//   } | null>(null);

//   const handleEdit = (consultationId: string) => {
//     store.enterEditMode(consultationId);
//   };

//   const handleCancel = () => {
//     if (store.hasUnsavedChanges) {
//       setShowUnsavedChangesDialog(true);
//     } else {
//       store.exitFormMode();
//     }
//   };

//   const handleDiscardChanges = () => {
//     setShowUnsavedChangesDialog(false);
//     store.exitFormMode();
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     await store.saveConsultation();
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
//                     onClick={() => store.enterAddMode()}
//                   >
//                     Add Consultation
//                   </Button>
//                 </AdminActionsGroup>
//               );
//             }}
//           </Observer>
//         </AdminPageHeaderBar>

//         <AdminScrollableContainer className="px-6 py-6">
//           <Observer>
//             {() =>
//               store.loadState.isLoading ? (
//                 <p>Loading...</p>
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

//         {/* View More Modal */}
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

// // Form component
// function ConsultationFormContent() {
//   return (
//     <form autoComplete="off" className={cn("flex flex-col  lg:p-6")}>
//       {/* Add the accordions at the top */}
//       <div className="space-y-1 mb-1">
//         <AppointmentDetails />
//         <LastVisitStatus />
//       </div>
//       <VisitInformationSection />
//       <PatientComplaintsSection />
//       <ClinicalAssessmentSection />
//       <TestsScansSection />
//       <FollowUpSection />
//     </form>
//   );
// }

// // Visit Information Section
// function VisitInformationSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <DetailPanelTitle>Visit Information</DetailPanelTitle>
//       </DetailPanelHeader>
      
//       <DetailPanelContent className="p-6">
//         <Observer>
//           {() => (
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//               <TextFormField
//                 id="input-visit-number"
//                 label="Visit Number"
//                 placeholder="Enter visit number"
//                 field={store.visitNumber}
//                 required
//               />
              
//               <TextFormField
//                 id="input-visit-type"
//                 label="Visit Type"
//                 placeholder="Visit type"
//                 field={store.visitType}
//                 disabled
//               />
              
//               <TextFormField
//                 id="input-seen-by"
//                 label="Seen By (Doctor)"
//                 placeholder="Enter doctor name"
//                 field={store.seenBy}
//                 required
//               />
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }

// // Patient Complaints & Symptoms Section
// function PatientComplaintsSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <DetailPanelTitle>Patient Complaints & Symptoms</DetailPanelTitle>
//       </DetailPanelHeader>
      
//       <DetailPanelContent className="p-6">
//         <Observer>
//           {() => (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <TextareaFormField
//                 id="input-chief-complaints"
//                 label="Chief Complaints"
//                 placeholder="Enter chief complaints"
//                 field={store.chiefComplaints}
             
//                 rows={4}
//               />
              
//               <TextareaFormField
//                 id="input-symptoms"
//                 label="Symptoms"
//                 placeholder="Enter symptoms"
//                 field={store.symptoms}
             
//                 rows={4}
//               />
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }


// // Clinical Assessment Section - Updated with Fixed Observer
// function ClinicalAssessmentSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <DetailPanelTitle>Clinical Assessment</DetailPanelTitle>
//       </DetailPanelHeader>
      
//       <DetailPanelContent className="p-6">
//         <Observer>
//           {() => (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <TextareaFormField
//                 id="input-diagnosis"
//                 label="Diagnosis"
//                 placeholder="Enter diagnosis"
//                 field={store.diagnosis}
//                 rows={4}
//               />
              
//               <TextareaFormField
//                 id="input-risks"
//                 label="Risks"
//                 placeholder="Enter risks"
//                 field={store.risks}
//                 rows={4}
//               />
              
//               <TextareaFormField
//                 id="input-plan-of-management"
//                 label="Plan of Management"
//                 placeholder="Enter plan of management"
//                 field={store.planOfManagement}
//                 rows={4}
//               />
              
//               <TextareaFormField
//                 id="input-prescriptions"
//                 label="Prescriptions"
//                 placeholder="Enter prescriptions"
//                 field={store.prescriptions}
//                 rows={4}
//               />
              
//               <div className="pt-8 space-y-2">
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
//                       // Trigger validation when checkbox changes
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
                
//                 {/* Display validation error for checkbox if any */}
//                 {store.visibleToPatient.error && (
//                   <p className="text-sm text-destructive mt-1">
//                     {store.visibleToPatient.error}
//                   </p>
//                 )}
//               </div>
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }
// // Tests & Scans Section
// function TestsScansSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <DetailPanelTitle>Tests & Scans</DetailPanelTitle>
//       </DetailPanelHeader>
      
//       <DetailPanelContent className="p-6">
//         <Observer>
//           {() => (
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <TextareaFormField
//                 id="input-lab-tests"
//                 label="Lab Tests Prescribed"
//                 placeholder="Enter lab tests prescribed"
//                 field={store.labTests}
//                 rows={4}
//               />
              
//               <TextareaFormField
//                 id="input-scans-imaging"
//                 label="Scans/Imaging Prescribed"
//                 placeholder="Enter scans/imaging prescribed"
//                 field={store.scansImaging}
//                 rows={4}
//               />
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }

// // Follow-Up Section
// function FollowUpSection() {
//   const store = useConsultationFormStore();
  
//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <DetailPanelTitle>Follow-Up</DetailPanelTitle>
//       </DetailPanelHeader>
      
//       <DetailPanelContent className="p-6">
//         <Observer>
//           {() => (
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//               <DateFormField
//                 id="input-follow-up-date"
//                 label="Follow-up Date"
//                 placeholder="Select follow-up date"
//                 field={store.followUpDate}
//               />
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }
import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { ConsultationFormStore } from "./store";
import { ConsultationFormContext, useConsultationFormStore } from "./context";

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
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { cn } from "@/ui/utils/cn";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { toAppError } from "@/core/error/app-error-factory";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { FileText } from "lucide-react";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/ui/components/dialog";
import { useConsultationColumns } from "./columtable";
import LastVisitStatus from "./lastvisit";
import AppointmentDetails from "./appointment";
import { SearchInput } from "@/ui/components/search-input";
import { useSessionStore } from "@/features/session/context";
import { GenericFilterPopover } from "./fliter";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";

// Helper functions to build routes
const buildConsultationFormRoute = (patientId: string | number) => 
  `/admin/patients/${patientId}/consultation-form`;

const buildConsultationFormAddRoute = (patientId: string | number) => 
  `/admin/patients/${patientId}/consultation-form/add`;

const buildConsultationFormEditRoute = (patientId: string | number, consultationId: string) => 
  `/admin/patients/${patientId}/consultation-form/edit/${consultationId}`;

// Main component
export default function ConsultationFormPage() {
  const { patientId, consultationId } = useParams<{ 
    patientId: string; 
    consultationId?: string;
  }>();
  const location = useLocation();
  const storeRef = useRef<ConsultationFormStore | null>(null);
  const sessionStore = useSessionStore();

  if (!storeRef.current) {
    storeRef.current = new ConsultationFormStore(sessionStore);
  }

  // Determine mode based on route and manage store state
  useEffect(() => {
    if (!patientId || !storeRef.current) return;

    const store = storeRef.current;
    const isAddRoute = location.pathname.endsWith('/add');
    const isEditRoute = location.pathname.includes('/edit/');

    // Load consultations first if not already loaded
    if (store.loadState.isInit) {
      store.loadConsultations(Number(patientId));
    }

    // Set mode based on route
    if (isAddRoute) {
      store.enterAddMode();
    } else if (isEditRoute && consultationId) {
      // Wait for consultations to load before entering edit mode
      const checkAndEnterEdit = () => {
        if (store.loadState.isLoaded) {
          store.enterEditMode(consultationId);
        } else if (!store.loadState.isLoading && !store.loadState.isError) {
          // If not loading and not loaded, try loading again
          store.loadConsultations(Number(patientId)).then(() => {
            store.enterEditMode(consultationId);
          });
        }
      };
      
      setTimeout(checkAndEnterEdit, 100);
    } else {
      // View mode - ensure form is closed
      if (store.isFormOpen) {
        store.exitFormMode();
      }
    }
  }, [patientId, consultationId, location.pathname]);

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
    if (patientId) {
      navigate(buildConsultationFormEditRoute(patientId, consultationId));
    }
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
      navigateToList();
    }
  };

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    store.resetForm();
    navigateToList();
  };

  const navigateToList = () => {
    if (patientId) {
      navigate(buildConsultationFormRoute(patientId));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.saveConsultation();
    // Only navigate back if save was successful
    if (success !== false) {
      navigateToList();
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

        <AdminScrollableContainer className="px-6 py-6">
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

        {/* View More Modal */}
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

// Form component
function ConsultationFormContent() {
  return (
    <form autoComplete="off" className={cn("flex flex-col lg:p-6")}>
      <div className="space-y-1 mb-1">
        <AppointmentDetails />
        <LastVisitStatus />
      </div>
      <VisitInformationSection />
      <PatientComplaintsSection />
      <ClinicalAssessmentSection />
      <TestsScansSection />
      <FollowUpSection />
    </form>
  );
}

// Visit Information Section
function VisitInformationSection() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Visit Information</DetailPanelTitle>
      </DetailPanelHeader>
      
      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <TextFormField
                id="input-visit-number"
                label="Visit Number"
                placeholder="Enter visit number"
                field={store.visitNumber}
                required
              />
              
              <TextFormField
                id="input-visit-type"
                label="Visit Type"
                placeholder="Visit type"
                field={store.visitType}
                disabled
              />
              
              <TextFormField
                id="input-seen-by"
                label="Seen By (Doctor)"
                placeholder="Enter doctor name"
                field={store.seenBy}
                required
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Patient Complaints & Symptoms Section
function PatientComplaintsSection() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Patient Complaints & Symptoms</DetailPanelTitle>
      </DetailPanelHeader>
      
      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextareaFormField
                id="input-chief-complaints"
                label="Chief Complaints"
                placeholder="Enter chief complaints"
                field={store.chiefComplaints}
                rows={4}
              />
              
              <TextareaFormField
                id="input-symptoms"
                label="Symptoms"
                placeholder="Enter symptoms"
                field={store.symptoms}
                rows={4}
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Clinical Assessment Section
function ClinicalAssessmentSection() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Clinical Assessment</DetailPanelTitle>
      </DetailPanelHeader>
      
      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextareaFormField
                id="input-diagnosis"
                label="Diagnosis"
                placeholder="Enter diagnosis"
                field={store.diagnosis}
                rows={4}
              />
              
              <TextareaFormField
                id="input-risks"
                label="Risks"
                placeholder="Enter risks"
                field={store.risks}
                rows={4}
              />
              
              <TextareaFormField
                id="input-plan-of-management"
                label="Plan of Management"
                placeholder="Enter plan of management"
                field={store.planOfManagement}
                rows={4}
              />
              
              <TextareaFormField
                id="input-prescriptions"
                label="Prescriptions"
                placeholder="Enter prescriptions"
                field={store.prescriptions}
                rows={4}
              />
              
              <div className="pt-8 space-y-2">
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
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Tests & Scans Section
function TestsScansSection() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Tests & Scans</DetailPanelTitle>
      </DetailPanelHeader>
      
      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TextareaFormField
                id="input-lab-tests"
                label="Lab Tests Prescribed"
                placeholder="Enter lab tests prescribed"
                field={store.labTests}
                rows={4}
              />
              
              <TextareaFormField
                id="input-scans-imaging"
                label="Scans/Imaging Prescribed"
                placeholder="Enter scans/imaging prescribed"
                field={store.scansImaging}
                rows={4}
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// Follow-Up Section
function FollowUpSection() {
  const store = useConsultationFormStore();
  
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>Follow-Up</DetailPanelTitle>
      </DetailPanelHeader>
      
      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <DateFormField
                id="input-follow-up-date"
                label="Follow-up Date"
                placeholder="Select follow-up date"
                field={store.followUpDate}
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}