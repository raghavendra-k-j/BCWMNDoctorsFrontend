// import React, { useEffect, useRef, useState } from "react";
// import { Observer } from "mobx-react-lite";
// import { useTranslation } from "react-i18next";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//   AdminPageHeaderBar,
//   AdminTitleGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import { Button } from "@/ui/components/button";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
// } from "@/features/shared/components/card/detail-panel-card";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { Checkbox } from "@/ui/components/checkbox";
// import { Label } from "@/ui/components/label";
// import { FieldError } from "@/ui/components/field";
// import { FileText } from "lucide-react";
// import { useBlocker, useNavigate, useParams } from "react-router-dom";
// import { MedicalHistoryContext, useMedicalHistoryStore } from "./context";
// import { MedicalHistoryStore } from "./store";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import { medicalHistoryNamespace } from "@/i18n/namespaces";
// import { AdminPageCrumbSeparator } from "@/features/shared/components/patient-containers/patient-page-title";

// export default function MedicalHistoryPage() {
//   const { t } = useTranslation([medicalHistoryNamespace]);
//   const storeRef = useRef<MedicalHistoryStore | null>(null);

//   if (!storeRef.current) {
//     storeRef.current = new MedicalHistoryStore({ t });
//   }

//   return (
//     <MedicalHistoryContext.Provider value={storeRef.current}>
//       <PageInner />
//     </MedicalHistoryContext.Provider>
//   );
// }

// function PageInner() {
//   const store = useMedicalHistoryStore();
//   const navigate = useNavigate();
//   const { patientId } = useParams<{ patientId: string }>();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

//   const blocker = useBlocker(
//     ({ currentLocation, nextLocation }) =>
//       store.hasUnsavedChanges &&
//       currentLocation.pathname !== nextLocation.pathname
//   );

//   useEffect(() => {
//     if (patientId) {
//       store.medicalLoadProfile(Number(patientId));
//     }
//   }, [patientId, store]);

//   useEffect(() => {
//     if (blocker.state === "blocked") {
//       setShowUnsavedChangesDialog(true);
//     }
//   }, [blocker.state]);

// const handleDiscardChanges = () => {
//   setShowUnsavedChangesDialog(false);
  
//   // Scenario A: User tried to navigate away (blocker intercepted)
//   if (blocker.state === "blocked") {
//     // Allow navigation to proceed (changes will be lost)
//     blocker.proceed?.();
//   } else {
//     // Scenario B: User clicked Cancel button (we show modal manually)
//     // Discard all unsaved changes and navigate back to previous page
//     store.cancelEditing();
//     navigate(-1);
//   }
// };


// //   const handleDiscardChanges = () => {
// //   setShowUnsavedChangesDialog(false);
// //   // Don't call cancelEditing here - just proceed with navigation
// //   // The form will be reset when the component unmounts or when returning
// //   blocker.proceed?.();
// // };

// const handleStayOnPage = () => {
//   setShowUnsavedChangesDialog(false);
  
//   // Scenario A: User tried to navigate away
//   if (blocker.state === "blocked") {
//     // Prevent navigation, stay on current page
//     blocker.reset?.();
//   }
//   // Scenario B: User clicked Cancel button
//   // Just close the dialog, stay in edit mode with unsaved changes
//   // No additional action needed
// };
// //   const handleStayOnPage = () => {
// //   setShowUnsavedChangesDialog(false);
// //   // Just reset the blocker - don't touch the form data
// //   blocker.reset?.();
// // };




// const handleCancel = (e: React.MouseEvent) => {
//   e.preventDefault();
//   e.stopPropagation();
  
//   // Check for unsaved changes before canceling
//   if (store.hasUnsavedChanges) {
//     // Show confirmation modal if there are unsaved changes
//     setShowUnsavedChangesDialog(true);
//   } else {
//     // No unsaved changes
//     if (!store.hasData) {
//       // If no data exists (create mode), navigate back
//       navigate(-1);
//     } else {
//       // If data exists (edit mode), just exit edit mode
//       store.setEditing(false);
//     }
//   }
// };
//   // const handleCancel = (e: React.MouseEvent) => {
//   //   e.preventDefault();
//   //   e.stopPropagation();
    
//   //   // If no data exists, navigate back instead of canceling
//   //   if (!store.hasData) {
//   //     navigate(-1);
//   //     return;
//   //   }
//   //   store.setEditing(false);
//   // };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     await store.submitForm({ 
//       showSuccessToast: true, 
//       exitEditMode: true 
//     });
//   };

//   const handleBackClick = () => {
//     if (store.isEditing) {
//       if (store.hasUnsavedChanges) {
//         setShowUnsavedChangesDialog(true);
//       } else {
//         if (!store.hasData) {
//           navigate(-1);
//         } else {
//           store.setEditing(false);
//         }
//       }
//     } else {
//       navigate(-1);
//     }
//   };

//   return (
//     <AdminFixedMain asChild>
//       <form onSubmit={handleSubmit} autoComplete="off">
//         <AdminPageHeaderBar>
//           <AdminTitleGroup>
//             <AdminPageCrumb
//               title="Medical History"
//               variant="active"
//               // onClick={handleBackClick}
//               icon={FileText}
//             />
//             {store.isEditing && store.hasData && (
//               <>
//                 <AdminPageCrumbSeparator />
//                 <AdminPageCrumb 
//                   title="Edit" 
//                   variant="active" 
//                 />
//               </>
//             )}
//           </AdminTitleGroup>
//           <Observer>
//             {() => {
//               // No data = show Save button (create mode)
//               if (!store.hasData) {
//                 return (
//                   <SaveButton
//                     text={store.submitState.isLoading ? "Saving..." : "Save"}
//                     type="submit"
//                     loading={store.submitState.isLoading}
//                     disabled={store.submitState.isLoading}
//                   />
//                 );
//               }

//               // Has data + editing = show Cancel and Save Changes
//               if (store.isEditing) {
//                 return (
//                   <div className="flex gap-2">
//                     <Button
//                       variant="outline"
//                       type="button"
//                       onClick={handleCancel}
//                       disabled={store.submitState.isLoading}
//                     >
//                       Cancel
//                     </Button>
//                     <SaveButton
//                       text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
//                       type="submit"
//                       loading={store.submitState.isLoading}
//                       disabled={store.submitState.isLoading}
//                     />
//                   </div>
//                 );
//               }

//               // Has data + not editing = show Edit button
//               return (
//                 <Button variant="outline" onClick={() => store.setEditing(true)}>
//                   Edit
//                 </Button>
//               );
//             }}
//           </Observer>
//         </AdminPageHeaderBar>

//         <AdminScrollableContainer className="px-6 py-6">
//           <Observer>
//             {() => {
//               // Show loading state
//               if (store.loadState.isLoading) {
//                 return (
//                   <div className="flex justify-center items-center h-64">
//                     <p className="text-slate-500">Loading...</p>
//                   </div>
//                 );
//               }

          
              
// // Show error state
// if (store.loadState.isError) {
//   // Show empty editable form for any error (including 404 not found)
//   return <MedicalHistoryForm isEditing={true} isFirstEntry={true} />;
// }
//               // No data = show editable form for first-time entry (create mode)
//               // Has data + not editing = show read-only form
//               // Has data + editing = show editable form (update mode)
//               const isFormEditable = !store.hasData || store.isEditing;

//               return <MedicalHistoryForm isEditing={isFormEditable} isFirstEntry={!store.hasData} />;
//             }}
//           </Observer>
//         </AdminScrollableContainer>

//         <ConfirmationDialog
//           open={showUnsavedChangesDialog}
//           onOpenChange={setShowUnsavedChangesDialog}
//           title="Unsaved Changes"
//           description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
//           confirmLabel="Discard Changes"
//           cancelLabel="Stay on Page"
//           onConfirm={handleDiscardChanges}
//           onCancel={handleStayOnPage}
//           variant="destructive"
//         />
//       </form>
//     </AdminFixedMain>
//   );
// }

// interface MedicalHistoryFormProps {
//   isEditing: boolean;
//   isFirstEntry?: boolean;
// }

// export function MedicalHistoryForm({ isEditing, isFirstEntry = false }: MedicalHistoryFormProps) {
//   const store = useMedicalHistoryStore();
//   const isDisabled = !isEditing || store.submitState.isLoading;

//   return (
//     <div className="space-y-6">
//       {/* First entry header */}
//       {isFirstEntry && (
//         <div >
         
//         </div>
//       )}
      
//       {/* Style override for disabled textareas to show normal text color */}
//       {isDisabled && (
//         <style>{`
//           .medical-history-form textarea:disabled {
//             color: #0f172a !important;
//             opacity: 1 !important;
//             -webkit-text-fill-color: #0f172a !important;
//           }
//         `}</style>
//       )}
//       <DetailPanelCard>
//         <DetailPanelContent className="p-6">
//           <Observer>
//             {() => (
//               <div className="medical-history-form grid grid-cols-1 md:grid-cols-2 gap-6">
//                 {/* Past History with Risk Checkbox */}
//                 <div className="space-y-3">
//                   <TextareaFormField
//                     id="input-past-history"
//                     label={store.t("field_past_history_label")}
//                     placeholder={store.t("field_past_history_placeholder")}
//                     field={store.pastHistory}
//                     rows={3}
//                     disabled={isDisabled}
//                   />
//                   <div className="space-y-2">
//                     <div className="flex items-center space-x-2">
//                       <Checkbox
//                         id="past-history-risk"
//                         checked={store.pastHistoryHasRisk}
//                         onCheckedChange={(checked) =>
//                           store.setPastHistoryHasRisk(!!checked)
//                         }
//                         disabled={isDisabled}
//                       />
//                       <Label htmlFor="past-history-risk" className="text-sm cursor-pointer">
//                         {store.t("field_mark_as_risk_label")}
//                       </Label>
//                     </div>
//                     {store.pastHistoryRiskError && (
//                       <FieldError
//                         className="ml-6"
//                         errors={[{ message: store.pastHistoryRiskError }]}
//                       />
//                     )}
//                   </div>
//                 </div>

//                 {/* Personal History with Risk Checkbox */}
//                 <div className="space-y-3">
//                   <TextareaFormField
//                     id="input-personal-history"
//                     label={store.t("field_personal_history_label")}
//                     placeholder={store.t("field_personal_history_placeholder")}
//                     field={store.personalHistory}
//                     rows={3}
//                     disabled={isDisabled}
//                   />
//                   <div className="space-y-2">
//                     <div className="flex items-center space-x-2">
//                       <Checkbox
//                         id="personal-history-risk"
//                         checked={store.personalHistoryHasRisk}
//                         onCheckedChange={(checked) =>
//                           store.setPersonalHistoryHasRisk(!!checked)
//                         }
//                         disabled={isDisabled}
//                       />
//                       <Label htmlFor="personal-history-risk" className="text-sm cursor-pointer">
//                         {store.t("field_mark_as_risk_label")}
//                       </Label>
//                     </div>
//                     {store.personalHistoryRiskError && (
//                       <FieldError
//                         className="ml-6"
//                         errors={[{ message: store.personalHistoryRiskError }]}
//                       />
//                     )}
//                   </div>
//                 </div>

//                 {/* Family History with Risk Checkbox */}
//                 <div className="space-y-3">
//                   <TextareaFormField
//                     id="input-family-history"
//                     label={store.t("field_family_history_label")}
//                     placeholder={store.t("field_family_history_placeholder")}
//                     field={store.familyHistory}
//                     rows={3}
//                     disabled={isDisabled}
//                   />
//                   <div className="space-y-2">
//                     <div className="flex items-center space-x-2">
//                       <Checkbox
//                         id="family-history-risk"
//                         checked={store.familyHistoryHasRisk}
//                         onCheckedChange={(checked) =>
//                           store.setFamilyHistoryHasRisk(!!checked)
//                         }
//                         disabled={isDisabled}
//                       />
//                       <Label htmlFor="family-history-risk" className="text-sm cursor-pointer">
//                         {store.t("field_mark_as_risk_label")}
//                       </Label>
//                     </div>
//                     {store.familyHistoryRiskError && (
//                       <FieldError
//                         className="ml-6"
//                         errors={[{ message: store.familyHistoryRiskError }]}
//                       />
//                     )}
//                   </div>
//                 </div>

//                 {/* Present Medication */}
//                 <TextareaFormField
//                   id="input-present-medication"
//                   label={store.t("field_present_medication_label")}
//                   placeholder={store.t("field_present_medication_placeholder")}
//                   field={store.presentMedication}
//                   rows={3}
//                   disabled={isDisabled}
//                 />

//                 {/* Allergies */}
//                 <TextareaFormField
//                   id="input-allergies"
//                   label={store.t("field_allergies_label")}
//                   placeholder={store.t("field_allergies_placeholder")}
//                   field={store.allergies}
//                   rows={3}
//                   disabled={isDisabled}
//                 />

//                 {/* Surgical History */}
//                 <TextareaFormField
//                   id="input-surgical-history"
//                   label={store.t("field_surgical_history_label")}
//                   placeholder={store.t("field_surgical_history_placeholder")}
//                   field={store.surgicalHistory}
//                   rows={3}
//                   disabled={isDisabled}
//                 />
//               </div>
//             )}
//           </Observer>
//         </DetailPanelContent>
//       </DetailPanelCard>
//     </div>
//   );
// }


import React, { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import {
  DetailPanelCard,
  DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { FieldError } from "@/ui/components/field";
import { FileText } from "lucide-react";
import { useBlocker, useParams } from "react-router-dom";
import { MedicalHistoryContext, useMedicalHistoryStore } from "./context";
import { MedicalHistoryStore } from "./store";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { medicalHistoryNamespace } from "@/i18n/namespaces";
import { AdminPageCrumbSeparator } from "@/features/shared/components/patient-containers/patient-page-title";

export default function MedicalHistoryPage() {
  const { t } = useTranslation([medicalHistoryNamespace]);
  const storeRef = useRef<MedicalHistoryStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new MedicalHistoryStore({ t });
  }

  return (
    <MedicalHistoryContext.Provider value={storeRef.current}>
      <PageInner />
    </MedicalHistoryContext.Provider>
  );
}

function PageInner() {
  const store = useMedicalHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.medicalLoadProfile(Number(patientId));
    }
  }, [patientId, store]);

  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker.state]);

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    blocker.proceed?.();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
    blocker.reset?.();
  };

  const handleCancel = () => {
    // Check for unsaved changes
    if (store.hasUnsavedChanges) {
      // Show confirmation dialog
      setShowUnsavedChangesDialog(true);
    } else {
      // No unsaved changes - just revert and exit edit mode
      store.revertToInitialValues();
      store.setEditing(false);
    }
  };

  const handleCancelWithRevert = () => {
    // This is called from the confirmation dialog when user confirms discard
    setShowUnsavedChangesDialog(false);
    // Revert all changes to initial values
    store.revertToInitialValues();
    // Exit edit mode
    store.setEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.submitForm({ 
      showSuccessToast: true, 
      exitEditMode: true 
    });
    
    // If save was successful, the store already exits edit mode
    // No additional action needed here
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title="Medical History"
              variant="active"
              icon={FileText}
            />
            {store.isEditing && store.hasData && (
              <>
                <AdminPageCrumbSeparator />
                <AdminPageCrumb 
                  title="Edit" 
                  variant="active" 
                />
              </>
            )}
          </AdminTitleGroup>
          <Observer>
            {() => {
              // No data = show Save button (create mode)
              if (!store.hasData) {
                return (
                  <SaveButton
                    text={store.submitState.isLoading ? "Saving..." : "Save"}
                    type="submit"
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                  />
                );
              }

              // Has data + editing = show Cancel and Save Changes
              if (store.isEditing) {
                return (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleCancel}
                      disabled={store.submitState.isLoading}
                    >
                      Cancel
                    </Button>
                    <SaveButton
                      text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
                      type="submit"
                      loading={store.submitState.isLoading}
                      disabled={store.submitState.isLoading}
                    />
                  </div>
                );
              }

              // Has data + not editing = show Edit button
              return (
                <Button variant="outline" onClick={() => store.setEditing(true)}>
                  Edit
                </Button>
              );
            }}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer className="px-6 py-6">
          <Observer>
            {() => {
              // Show loading state
              if (store.loadState.isLoading) {
                return (
                  <div className="flex justify-center items-center h-64">
                    <p className="text-slate-500">Loading...</p>
                  </div>
                );
              }

              // Show error state or editable form for first entry
              if (store.loadState.isError) {
                return <MedicalHistoryForm isEditing={true} isFirstEntry={true} />;
              }
              
              // No data = show editable form for first-time entry (create mode)
              // Has data + not editing = show read-only form
              // Has data + editing = show editable form (update mode)
              const isFormEditable = !store.hasData || store.isEditing;

              return <MedicalHistoryForm isEditing={isFormEditable} isFirstEntry={!store.hasData} />;
            }}
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title="Unsaved Changes"
          description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
          confirmLabel="Discard Changes"
          cancelLabel="Stay on Page"
          onConfirm={blocker.state === "blocked" ? handleDiscardChanges : handleCancelWithRevert}
          onCancel={handleStayOnPage}
          variant="destructive"
        />
      </form>
    </AdminFixedMain>
  );
}

interface MedicalHistoryFormProps {
  isEditing: boolean;
  isFirstEntry?: boolean;
}

export function MedicalHistoryForm({ isEditing, isFirstEntry = false }: MedicalHistoryFormProps) {
  const store = useMedicalHistoryStore();
  const isDisabled = !isEditing || store.submitState.isLoading;

  return (
    <div className="space-y-6">
      {/* Style override for disabled textareas to show normal text color */}
      {isDisabled && (
        <style>{`
          .medical-history-form textarea:disabled {
            color: #0f172a !important;
            opacity: 1 !important;
            -webkit-text-fill-color: #0f172a !important;
          }
        `}</style>
      )}
      <DetailPanelCard>
        <DetailPanelContent className="p-6">
          <Observer>
            {() => (
              <div className="medical-history-form grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Past History with Risk Checkbox */}
                <div className="space-y-3">
                  <TextareaFormField
                    id="input-past-history"
                    label={store.t("field_past_history_label")}
                    placeholder={store.t("field_past_history_placeholder")}
                    field={store.pastHistory}
                    rows={3}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="past-history-risk"
                        checked={store.pastHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPastHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="past-history-risk" className="text-sm cursor-pointer">
                        {store.t("field_mark_as_risk_label")}
                      </Label>
                    </div>
                    {store.pastHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.pastHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Personal History with Risk Checkbox */}
                <div className="space-y-3">
                  <TextareaFormField
                    id="input-personal-history"
                    label={store.t("field_personal_history_label")}
                    placeholder={store.t("field_personal_history_placeholder")}
                    field={store.personalHistory}
                    rows={3}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="personal-history-risk"
                        checked={store.personalHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPersonalHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="personal-history-risk" className="text-sm cursor-pointer">
                        {store.t("field_mark_as_risk_label")}
                      </Label>
                    </div>
                    {store.personalHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.personalHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Family History with Risk Checkbox */}
                <div className="space-y-3">
                  <TextareaFormField
                    id="input-family-history"
                    label={store.t("field_family_history_label")}
                    placeholder={store.t("field_family_history_placeholder")}
                    field={store.familyHistory}
                    rows={3}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="family-history-risk"
                        checked={store.familyHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setFamilyHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="family-history-risk" className="text-sm cursor-pointer">
                        {store.t("field_mark_as_risk_label")}
                      </Label>
                    </div>
                    {store.familyHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.familyHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Present Medication */}
                <TextareaFormField
                  id="input-present-medication"
                  label={store.t("field_present_medication_label")}
                  placeholder={store.t("field_present_medication_placeholder")}
                  field={store.presentMedication}
                  rows={3}
                  disabled={isDisabled}
                />

                {/* Allergies */}
                <TextareaFormField
                  id="input-allergies"
                  label={store.t("field_allergies_label")}
                  placeholder={store.t("field_allergies_placeholder")}
                  field={store.allergies}
                  rows={3}
                  disabled={isDisabled}
                />

                {/* Surgical History */}
                <TextareaFormField
                  id="input-surgical-history"
                  label={store.t("field_surgical_history_label")}
                  placeholder={store.t("field_surgical_history_placeholder")}
                  field={store.surgicalHistory}
                  rows={3}
                  disabled={isDisabled}
                />
              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
    </div>
  );
}