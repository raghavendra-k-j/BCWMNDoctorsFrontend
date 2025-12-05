// import { SaveButton } from "@/features/shared/components/button/save-button";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
//   DetailPanelHeader,
//   DetailPanelTitle
// } from "@/features/shared/components/card/detail-panel-card";
// import { Button } from "@/ui/components/button";
// import { DateFormField } from "@/ui/components/date-field/date-form-field";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { pregnancyNamespace } from "@/i18n/namespaces";
// import { useCurrentPregnancyStore } from "../currentpregnancy/context";

// export function CurrentPregnancySection() {
//   const { t } = useTranslation([pregnancyNamespace]);
//   const store = useCurrentPregnancyStore();
//   const [showCancelWarning, setShowCancelWarning] = useState(false);

//   useEffect(() => {
//     if (!store.loadState.isLoaded) return;
//     // If no data exists, start in edit mode
//     if (!store.hasPregnancyData) {
//       store.enableEditMode();
//     }
//   }, [store.loadState.isLoaded, store.hasPregnancyData]);

//   const handleSavePregnancy = async () => {
//     const ok = await store.submitForm();
//     if (ok !== false) {
//       // Form saved successfully
//     }
//   };

//   const handleCancelEdit = () => {
//     if (store.hasUnsavedChanges) {
//       setShowCancelWarning(true);
//     } else {
//       store.discardChanges();
//     }
//   };

//   const handleDiscardChanges = () => {
//     setShowCancelWarning(false);
//     store.discardChanges();
//   };

//   const handleStayEditing = () => {
//     setShowCancelWarning(false);
//   };

//   const handleSaveChanges = async () => {
//     if (!store.validateForm()) return;
//     const ok = await store.submitForm();
//     if (ok !== false) {
//       // Form saved successfully
//     }
//   };

//   return (
//     <>
//       <DetailPanelCard>
//         <DetailPanelHeader>
//           <div className="flex justify-between items-center">
//             <DetailPanelTitle>{t("section_current_pregnancy_title")}</DetailPanelTitle>
//             <Observer>
//               {() => {
//                 // Show Edit button when data exists and not in edit mode
//                 if (store.hasPregnancyData && !store.isEditMode) {
//                   return (
//                     <Button
//                       variant="outline"
//                       type="button"
//                       onClick={() => store.enableEditMode()}
//                       disabled={store.submitState.isLoading}
//                     >
//                       {t("button_edit")}
//                     </Button>
//                   );
//                 }

//                 // Show Cancel + Save buttons when editing existing data
//                 if (store.isEditMode && store.hasPregnancyData) {
//                   return (
//                     <div className="flex gap-2">
//                       <Button
//                         variant="outline"
//                         type="button"
//                         onClick={handleCancelEdit}
//                         disabled={store.submitState.isLoading}
//                       >
//                         {t("button_cancel")}
//                       </Button>
//                       <SaveButton
//                         text={
//                           store.submitState.isLoading
//                             ? t("button_saving")
//                             : t("button_save_changes")
//                         }
//                         type="button"
//                         onClick={handleSaveChanges}
//                         loading={store.submitState.isLoading}
//                         disabled={store.submitState.isLoading}
//                       />
//                     </div>
//                   );
//                 }

//                 // Show Save button when creating new pregnancy
//                 if (!store.hasPregnancyData) {
//                   return (
//                     <SaveButton
//                       text={
//                         store.submitState.isLoading
//                           ? t("button_saving")
//                           : t("button_save")
//                       }
//                       type="button"
//                       onClick={handleSavePregnancy}
//                       loading={store.submitState.isLoading}
//                       disabled={store.submitState.isLoading}
//                     />
//                   );
//                 }

//                 return null;
//               }}
//             </Observer>
//           </div>
//         </DetailPanelHeader>

//         <DetailPanelContent className="p-6">
//           <Observer>
//             {() => (
//               <div className="space-y-6">
//                 {/* Section Title */}
//                 {/* <h3 className="text-lg font-medium">{t("section_pregnancy_dates")}</h3> */}

//                 {/* Date Fields Grid */}
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <DateFormField
//                     id="input-lmp-date"
//                     label={t("field_lmp_date_label")}
//                     placeholder={t("field_lmp_date_placeholder")}
//                     field={store.lmpDate}
//                     disabled={
//                       (store.hasPregnancyData && !store.isEditMode) ||
//                       store.submitState.isLoading
//                     }
//                   />
                  
//                   <DateFormField
//                     id="input-edd-date"
//                     label={t("field_edd_date_label")}
//                     placeholder={t("field_edd_date_placeholder")}
//                     field={store.eddDate}
//                     disabled={
//                       (store.hasPregnancyData && !store.isEditMode) ||
//                       store.submitState.isLoading
//                     }
//                   />
                  
//                   <DateFormField
//                     id="input-scan-edd-date"
//                     label={t("field_scan_edd_date_label")}
//                     placeholder={t("field_scan_edd_date_placeholder")}
//                     field={store.scanEddDate}
//                     disabled={
//                       (store.hasPregnancyData && !store.isEditMode) ||
//                       store.submitState.isLoading
//                     }
//                   />
                  
//                   <DateFormField
//                     id="input-pregnancy-end-date"
//                     label={t("field_pregnancy_end_date_label")}
//                     placeholder={t("field_pregnancy_end_date_placeholder")}
//                     field={store.pregnancyEndDate}
//                     disabled={
//                       (store.hasPregnancyData && !store.isEditMode) ||
//                       store.submitState.isLoading
//                     }
//                   />
//                 </div>

//                 {/* Pregnancy Outcome */}
//                 <TextareaFormField
//                   rows={2}
//                   id="input-pregnancy-outcome"
//                   label={t("field_pregnancy_outcome_label")}
//                   placeholder={t("field_pregnancy_outcome_placeholder")}
//                   field={store.pregnancyOutcome}
//                   disabled={
//                     (store.hasPregnancyData && !store.isEditMode) ||
//                     store.submitState.isLoading
//                   }
//                 />
//               </div>
//             )}
//           </Observer>
//         </DetailPanelContent>
//       </DetailPanelCard>

//       {/* Unsaved Changes Warning Dialog */}
//       <ConfirmationDialog
//         open={showCancelWarning}
//         onOpenChange={setShowCancelWarning}
//         title={t("dialog_unsaved_changes_title")}
//         description={t("dialog_unsaved_pregnancy_changes_description")}
//         confirmLabel={t("button_discard_changes")}
//         cancelLabel={t("button_keep_editing")}
//         onConfirm={handleDiscardChanges}
//         onCancel={handleStayEditing}
//         variant="destructive"
//       />
//     </>
//   );
// }

// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
// import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useRef, useState } from "react";
// import { useBlocker, useParams } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { pregnancyNamespace } from "@/i18n/namespaces";
// import { cn } from "@/ui/utils/cn";
// import { CurrentPregnancyContext, useCurrentPregnancyStore } from "../currentpregnancy/context";
// import { CurrentPregnancyStore } from "../currentpregnancy/store";
// import { CurrentPregnancySection } from "./currentpregrancy";


// export default function CurrentPregnancyPage() {
//   const { t } = useTranslation([pregnancyNamespace]);
//   const storeRef = useRef<CurrentPregnancyStore | null>(null);

//   if (!storeRef.current) {
//     storeRef.current = new CurrentPregnancyStore({ t });
//   }

//   return (
//     <CurrentPregnancyContext.Provider value={storeRef.current}>
//       <PageInner />
//     </CurrentPregnancyContext.Provider>
//   );
// }

// function PageInner() {
//   const { t } = useTranslation([pregnancyNamespace]);
//   const store = useCurrentPregnancyStore();
//   const { patientId } = useParams<{ patientId: string }>();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

//   // Block navigation when there are unsaved changes
//   const blocker = useBlocker(
//     ({ currentLocation, nextLocation }) =>
//       store.hasUnsavedChanges &&
//       currentLocation.pathname !== nextLocation.pathname
//   );

//   // Load pregnancy data on mount
//   useEffect(() => {
//     if (patientId) {
//       store.loadPregnancyData(Number(patientId));
//     }
//   }, [patientId, store]);

//   // Show dialog when navigation is blocked
//   useEffect(() => {
//     if (blocker.state === "blocked") {
//       setShowUnsavedChangesDialog(true);
//     }
//   }, [blocker.state]);

//   const handleDiscardChanges = () => {
//     setShowUnsavedChangesDialog(false);
//     blocker.proceed?.();
//   };

//   const handleStayOnPage = () => {
//     setShowUnsavedChangesDialog(false);
//     blocker.reset?.();
//   };

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     store.submitForm();
//   };

//   return (
//     <AdminFixedMain asChild>
//       <form onSubmit={handleSubmit} autoComplete="off">
//         <AdminScrollableContainer>
//           <Observer>
//             {() => {
//               // Loading state
//               if (store.loadState.isLoading) {
//                 return (
//                   <div className="flex items-center justify-center h-full">
//                     //message={t("loading_pregnancy_data")}
//                     <AdminPageLoader  />
//                   </div>
//                 );
//               }

//               // Error state
//               if (store.loadState.isError) {
//                 return (
//                   <div className="flex items-center justify-center h-full">
//                     <AdminPageError
//                       appError={store.loadState.error}
//                       onRetry={() => {
//                         if (patientId) {
//                           store.loadPregnancyData(Number(patientId));
//                         }
//                       }}
//                     />
//                   </div>
//                 );
//               }

//               // Loaded state
//               if (store.loadState.isLoaded) {
//                 return (
//                   <div className={cn("space-y-5 p-5")}>
//                     <CurrentPregnancySection />
//                   </div>
//                 );
//               }

//               return null;
//             }}
//           </Observer>
//         </AdminScrollableContainer>

//         {/* Navigation Blocker Dialog */}
//         <ConfirmationDialog
//           open={showUnsavedChangesDialog}
//           onOpenChange={setShowUnsavedChangesDialog}
//           title={t("dialog_unsaved_changes_title")}
//           description={t("dialog_unsaved_changes_description")}
//           confirmLabel={t("button_discard_changes")}
//           cancelLabel={t("button_stay_on_page")}
//           onConfirm={handleDiscardChanges}
//           onCancel={handleStayOnPage}
//           variant="destructive"
//         />
//       </form>
//     </AdminFixedMain>
//   );
// }

// // Re-export the hook for convenience
// export { useCurrentPregnancyStore } from "../currentpregnancy/context";