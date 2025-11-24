import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { ObstetricHistoryContext, useObstetricHistoryStore } from "./context";
import { ObstetricHistoryStore } from "./store";
import { ObstetricSummarySection } from "./obs-summary";
import { ObstetricHistorySection } from "./obs-history";

export default function ObstetricHistoryPage() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const storeRef = useRef<ObstetricHistoryStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new ObstetricHistoryStore({ t });
  }

  return (
    <ObstetricHistoryContext.Provider value={storeRef.current}>
      <PageInner />
    </ObstetricHistoryContext.Provider>
  );
}

function PageInner() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.loadObstetricHistory(Number(patientId));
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.submitForm();
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off">
        <AdminScrollableContainer>
          <Observer>
            {() => (
              <div className={cn("space-y-5 p-5")}>
                <ObstetricSummarySection />
                <ObstetricHistorySection />
              </div>
            )}
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title={t("dialog_unsaved_changes_title")}
          description={t("dialog_unsaved_changes_description")}
          confirmLabel={t("button_discard_changes")}
          cancelLabel={t("button_stay_on_page")}
          onConfirm={handleDiscardChanges}
          onCancel={handleStayOnPage}
          variant="destructive"
        />
      </form>
    </AdminFixedMain>
  );
}

// Re-export the hook for convenience
export { useObstetricHistoryStore } from "./context";

// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
//   DetailPanelHeader,
//   DetailPanelTitle
// } from "@/features/shared/components/card/detail-panel-card";
// import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
// import { Button } from "@/ui/components/button";
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import { SelectFormField } from "@/ui/components/select-field/select-form-field";
// import { Gender } from "@/domain/common/models/gender";
// import { Observer } from "mobx-react-lite";
// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { useBlocker, useParams } from "react-router-dom";
// import { ObstetricHistoryContext, useObstetricHistoryStore } from "./context";
// import { ObstetricHistoryStore, type ObstetricHistoryRow } from "./store";
// import {
//   digitsOnlyFormatter,
//   lengthLimitingFormatter
// } from "@/ui/input-formatters";
// import { CreateButton } from "@/features/shared/components/button/create-button";
// import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
// import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
// import {
//   ActionDialog,
//   ActionDialogBody,
//   ActionDialogCloseButton,
//   ActionDialogContent,
//   ActionDialogFooter,
//   ActionDialogHeader,
//   ActionDialogTitle
// } from "@/ui/components/dialog/action-dialog";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import {
//   type ColumnDef,
//   DataTable,
//   DataTableFooter
// } from "@/features/shared/components/datatable";
// import {
//   DataTableEmpty,
//   DataTableError
// } from "@/features/shared/components/datatable/data-table-state-views";
// import { YearPicker } from "@/ui/components/date-field/year-picker";
// import { cn } from "@/ui/utils/cn";
// import { toAppError } from "@/core/error/app-error-factory";
// import { Edit, Trash2 } from "lucide-react";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import { useTranslation } from "react-i18next";
// import { obstetricHistoryNamespace } from "@/i18n/namespaces";
// import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";

// export default function ObstetricHistoryPage() {
//   const { t } = useTranslation([obstetricHistoryNamespace]);
//   const storeRef = useRef<ObstetricHistoryStore | null>(null);

//   if (!storeRef.current) {
//     storeRef.current = new ObstetricHistoryStore({ t });
//   }

//   return (
//     <ObstetricHistoryContext.Provider value={storeRef.current}>
//       <PageInner />
//     </ObstetricHistoryContext.Provider>
//   );
// }

// function PageInner() {
//   const { t } = useTranslation([obstetricHistoryNamespace]);
//   const store = useObstetricHistoryStore();
//   const { patientId } = useParams<{ patientId: string }>();
//   const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] =
//     useState(false);

//   const blocker = useBlocker(
//     ({ currentLocation, nextLocation }) =>
//       store.hasUnsavedChanges &&
//       currentLocation.pathname !== nextLocation.pathname
//   );

//   useEffect(() => {
//     if (patientId) {
//       store.loadObstetricHistory(Number(patientId));
//     }
//   }, [patientId, store]);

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
//       <form onSubmit={handleSubmit} autoComplete="off" >
//         <AdminScrollableContainer>
//           <Observer>
//             {() => (
//               <div className={cn("space-y-5 p-5")}>
//                 <ObstetricSummarySection />
//                 <ObstetricHistorySection />
//               </div>
//             )}
//           </Observer>
//         </AdminScrollableContainer>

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

// function ObstetricSummarySection() {
//   const { t } = useTranslation([obstetricHistoryNamespace]);
//   const store = useObstetricHistoryStore();
//   const [isEditingSummary, setIsEditingSummary] = useState(false);

//   useEffect(() => {
//     if (!store.loadState.isLoaded) return;
//     setIsEditingSummary(!store.hasSummaryData);
//   }, [store.loadState.isLoaded, store.hasSummaryData]);

//   const handleSaveSummary = async () => {
//     const ok = await store.submitForm();
//     if (ok !== false) {
//       setIsEditingSummary(false);
//     }
//   };

//   const handleCancelEdit = () => {
//     store.revertToInitialValues();
//     setIsEditingSummary(false);
//   };

//   const handleSaveChanges = async () => {
//     if (!store.validateSummaryFields()) return;
//     const ok = await store.submitForm();
//     if (ok !== false) {
//       setIsEditingSummary(false);
//     }
//   };

//   return (
//     <DetailPanelCard>
//       <DetailPanelHeader>
//         <div className="flex justify-between items-center">
//           <DetailPanelTitle>{t("section_summary_title")}</DetailPanelTitle>
//           <Observer>
//             {() => {
//               if (store.hasSummaryData && !isEditingSummary) {
//                 return (
//                   <Button
//                     variant="outline"
//                     type="button"
//                     onClick={() => setIsEditingSummary(true)}
//                     disabled={store.submitState.isLoading}
//                   >
//                     {t("button_edit")}
//                   </Button>
//                 );
//               }

//               if (isEditingSummary && store.hasSummaryData) {
//                 return (
//                   <div className="flex gap-2">
//                     <Button
//                       variant="outline"
//                       type="button"
//                       onClick={handleCancelEdit}
//                       disabled={store.submitState.isLoading}
//                     >
//                       {t("button_cancel")}
//                     </Button>
//                     <SaveButton
//                       text={
//                         store.submitState.isLoading
//                           ? t("button_saving")
//                           : t("button_save_changes")
//                       }
//                       type="button"
//                       onClick={handleSaveChanges}
//                       loading={store.submitState.isLoading}
//                       disabled={store.submitState.isLoading}
//                     />
//                   </div>
//                 );
//               }

//               if (!store.hasSummaryData) {
//                 return (
//                   <SaveButton
//                     text={
//                       store.submitState.isLoading
//                         ? t("button_saving")
//                         : t("button_save")
//                     }
//                     type="button"
//                     onClick={handleSaveSummary}
//                     loading={store.submitState.isLoading}
//                     disabled={store.submitState.isLoading}
//                   />
//                 );
//               }

//               return null;
//             }}
//           </Observer>
//         </div>
//       </DetailPanelHeader>
//       <DetailPanelContent className="p-4">
//         <Observer>
//           {() => (
//             <div className="flex gap-6">
//               <TextFormField
//                 label={t("field_gravida_label")}
//                 field={store.gravida}
//                 placeholder={t("field_gravida_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_para_label")}
//                 field={store.para}
//                 placeholder={t("field_para_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_full_term_label")}
//                 field={store.totalTermBirths}
//                 placeholder={t("field_full_term_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_preterm_birth_label")}
//                 field={store.totalPretermBirths}
//                 placeholder={t("field_preterm_birth_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_miscarriages_label")}
//                 field={store.totalMiscarriages}
//                 placeholder={t("field_miscarriages_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_abortions_label")}
//                 field={store.totalAbortions}
//                 placeholder={t("field_abortions_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />

//               <TextFormField
//                 label={t("field_living_children_label")}
//                 field={store.totalLivingChildren}
//                 placeholder={t("field_living_children_placeholder")}
//                 className="col-span-1"
//                 inputFormatters={[
//                   digitsOnlyFormatter(),
//                   lengthLimitingFormatter(3)
//                 ]}
//                 disabled={
//                   (store.hasSummaryData && !isEditingSummary) ||
//                   store.submitState.isLoading
//                 }
//               />
//             </div>
//           )}
//         </Observer>
//       </DetailPanelContent>
//     </DetailPanelCard>
//   );
// }

// function ObstetricHistorySection() {
//   const { t } = useTranslation([obstetricHistoryNamespace]);
//   const store = useObstetricHistoryStore();
//   const { patientId } = useParams<{ patientId: string }>();
//   const [isAddModalOpen, setIsAddModalOpen] = useState(false);
//   const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
// const [deleteRowIndex, setDeleteRowIndex] = useState<number | null>(null);
//   const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
//   const [viewModalData, setViewModalData] = useState<{
//     title: string;
//     content: string;
//     pregnancyNo: number;
//   } | null>(null);

//   const handleRetry = () => {
//     if (patientId) {
//       store.loadObstetricHistory(Number(patientId));
//     }
//   };

//   const handleEdit = (index: number, row: ObstetricHistoryRow) => {
//     const resolvedIndex =
//       typeof index === "number" && index >= 0
//         ? index
//         : store.ObstetricHistory.findIndex(
//             (r) =>
//               (r.pregnancyNo?.value ?? "") === (row.pregnancyNo?.value ?? "")
//           );
//     const idx = resolvedIndex >= 0 ? resolvedIndex : -1;
//     if (idx >= 0) store.openModalForEdit(idx);
//     setEditingRowIndex(idx >= 0 ? idx : null);
//     setIsAddModalOpen(true);
//   };
// const handleDelete = (index: number) => {
//   setDeleteRowIndex(index);
//   setDeleteDialogOpen(true);
// };

// const confirmDelete = () => {
//   if (deleteRowIndex !== null) {
//     store.deleteObstetricHistoryRow(deleteRowIndex);
//     setDeleteRowIndex(null);
//   }
//   setDeleteDialogOpen(false);
// };
//   //   const handleDelete = (index: number) => {
//   //   store.deleteObstetricHistoryRow(index);
//   // };
 

//   const truncateText = (text: string, maxLength: number = 19) => {
//     if (!text) return "";
//     const trimmed = text.trim();
//     if (trimmed.length <= maxLength) return trimmed;
//     return { text: trimmed.substring(0, maxLength), isTruncated: true };
//   };

//   const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(
//     () => [
//       {
//         id: "pregnancyNo",
//         headerRenderFn: () => t("table_column_pregnancy_no"),
//         cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyNo.value || "-"
//       },
//       {
//         id: "year",
//         headerRenderFn: () => t("table_column_year"),
//         cellRenderFn: (row: ObstetricHistoryRow) => {
//           const val = row.pregnancyYear.value;
//           if (!val) return "-";
//           if (typeof val === "string") {
//             const s = val.trim();
//             if (/^\d{4}$/.test(s)) return s;
//             if (s.length >= 4 && /^\d{4}/.test(s.substring(0, 4))) {
//               return s.substring(0, 4);
//             }
//             return s;
//           }
//           return String(val);
//         }
//       },
//       {
//         id: "outcome",
//         headerRenderFn: () => t("table_column_outcome"),
//         cellRenderFn: (row: ObstetricHistoryRow) =>
//           row.pregnancyOutcome.value || "-"
//       },
//       {
//         id: "gestationalAge",
//         headerRenderFn: () => t("table_column_gestational_age"),
//         cellRenderFn: (row: ObstetricHistoryRow) =>
//           row.gestationalAge.value || "-"
//       },
//       {
//         id: "deliveryMode",
//         headerRenderFn: () => t("table_column_delivery_mode"),
//         cellRenderFn: (row: ObstetricHistoryRow) =>
//           row.modeOfDelivery.value || "-"
//       },
//       {
//         id: "babyGender",
//         headerRenderFn: () => t("table_column_baby_gender"),
//         cellRenderFn: (row: ObstetricHistoryRow) => row.babyGender.value || "-"
//       },
//       {
//         id: "babyWeight",
//         headerRenderFn: () => t("table_column_baby_weight"),
//         cellRenderFn: (row: ObstetricHistoryRow) => row.babyWeight.value || "-"
//       },
//       {
//         id: "risks",
//         headerRenderFn: () => t("table_column_risks"),
//         cellRenderFn: (row: ObstetricHistoryRow) => {
//           const risksValue = row.risks.value;
//           const truncated = truncateText(risksValue, 19);

//           if (typeof truncated === "string") {
//             return truncated || "-";
//           }

//           return (
//             <span>
//               {truncated.text}
//               <span
//                 className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   setViewModalData({
//                     title: t("table_column_risks"),
//                     content: risksValue || t("table_no_risks"),
//                     pregnancyNo: Number(row.pregnancyNo.value) || 0
//                   });
//                 }}
//               >
//                 ...
//               </span>
//             </span>
//           );
//         }
//       },
//       {
//         id: "remarks",
//         headerRenderFn: () => t("table_column_remarks"),
//         cellRenderFn: (row: ObstetricHistoryRow) => {
//           const remarksValue = row.remarks.value;
//           const truncated = truncateText(remarksValue, 19);

//           if (typeof truncated === "string") {
//             return truncated || "-";
//           }

//           return (
//             <span>
//               {truncated.text}
//               <span
//                 className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
//                 onClick={(e) => {
//                   e.stopPropagation();
//                   setViewModalData({
//                     title: t("table_column_remarks"),
//                     content: remarksValue || t("table_no_remarks"),
//                     pregnancyNo: Number(row.pregnancyNo.value) || 0
//                   });
//                 }}
//               >
//                 ...
//               </span>
//             </span>
//           );
//         }
//       },
//       {
//         id: "actions",
//         headerRenderFn: () => t("table_column_actions"),
//         cellRenderFn: (row: ObstetricHistoryRow) => (
//           <ActionCell
//             actions={[
//               {
//                 label: t("table_action_edit"),
//                 icon: Edit,
//                 onClick: () => {
//                   const idx = store.ObstetricHistory.findIndex(
//                     (r) =>
//                       (r.pregnancyNo?.value ?? "") ===
//                       (row.pregnancyNo?.value ?? "")
//                   );
//                   handleEdit(idx >= 0 ? idx : -1, row);
//                 }
//               },
//               {
//                 label: t("table_action_delete"),
//                 icon: Trash2,
//                 onClick: () => {
//                   const idx = store.ObstetricHistory.findIndex(
//                     (r) =>
//                       (r.pregnancyNo?.value ?? "") ===
//                       (row.pregnancyNo?.value ?? "")
//                   );
//                   if (idx >= 0) handleDelete(idx);
//                 },
//                 variant: "destructive"
//               }
//             ]}
//           />
//         )
//       }
//     ],
//     [store, t]
//   );

//   return (
//     <>
//       <DetailPanelCard className="pb-8">
//         <DetailPanelHeader>
//           <div className="flex justify-between items-center">
//             <DetailPanelTitle>{t("section_history_title")}</DetailPanelTitle>
//             <CreateButton
//               type="button"
//               variant="default"
//               size="default"
//               onClick={() => setIsAddModalOpen(true)}
//               disabled={store.submitState.isLoading}
//               text={t("button_add")}
//             />
//           </div>
//         </DetailPanelHeader>

//         <AdminDataTableContainer>
//           <Observer>
//             {() => (
//               <>
//                 <DataTable
//                   columns={columns}
//                   isInit={() => store.loadState.isInit}
//                   isLoading={() => store.loadState.isLoading}
//                   isError={() => store.loadState.isError}
//                   isLoaded={() => store.loadState.isLoaded}
//                   getError={() => store.loadState.error}
//                   getData={() => store.ObstetricHistory}
//                   // getData={() => store.pagedObstetricHistory}
//                   errorRenderFn={(error) => {
//                     const appError = toAppError(error);
//                     return (
//                       <DataTableError
//                         message={appError.message}
//                         description={appError.description}
//                         retryOptions={{ onRetry: handleRetry }}
//                       />
//                     );
//                   }}
//                   emptyRenderFn={() => (
//                     <DataTableEmpty description={t("table_empty_message")} />
//                   )}
//                 />

//                 {/* <Observer>
//                   {() =>
//                     store.loadState.isLoaded ? (
//                       <DataTableFooter
//                         currentPage={store.currentPage}
//                         pageSize={store.pageSize}
//                         totalItems={store.totalHistoryItems}
//                         onPageChange={(page) => store.changePage(page)}
//                         onPageSizeChange={(size) => store.changePageSize(size)}
//                       />
//                     ) : null
//                   }
//                 </Observer> */}
//               </>
//             )}
//           </Observer>
//         </AdminDataTableContainer>
//       </DetailPanelCard>

//       {/* View Modal for Risks/Remarks */}
//       {viewModalData && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//           <div className="bg-white rounded-xl shadow-lg p-6 w-[500px] max-h-[600px] overflow-auto">
//             <h2 className="text-lg font-semibold mb-4 border-b pb-3">
//               {viewModalData.title} - {t("table_column_pregnancy_no")}{" "}
//               {viewModalData.pregnancyNo}
//             </h2>
//             <div className="p-4 bg-gray-50 rounded-lg">
//               <div className="text-gray-800 whitespace-pre-wrap break-words">
//                 {viewModalData.content}
//               </div>
//             </div>
//             <div className="mt-6 flex justify-end">
//               <Button variant="outline" onClick={() => setViewModalData(null)}>
//                 {t("button_close")}
//               </Button>
//             </div>
//           </div>
//         </div>
//       )}

// {/* Delete Confirmation Dialog */}
// <DeleteConfirmationDialog
//   open={deleteDialogOpen}
//   onOpenChange={setDeleteDialogOpen}
//   title={t("dialog_delete_title")}
//   itemName={t("dialog_delete_item_name")}
//   customMessage={t("dialog_delete_confirm_message")}
//   confirmLabel={t("button_delete")}
//   cancelLabel={t("button_cancel")}
//   onConfirm={confirmDelete}
//   onCancel={() => {
//     setDeleteDialogOpen(false);
//     setDeleteRowIndex(null);
//   }}
// />
//       {/* Add/Edit Modal */}
//       <AddObstetricHistoryModal
//         open={isAddModalOpen}
//         onClose={() => {
//           setEditingRowIndex(null);
//           store.resetModalFields();
//           setIsAddModalOpen(false);
//         }}
//         isEditing={editingRowIndex !== null}
//         editingIndex={editingRowIndex}
//       />
//     </>
//   );
// }

// // Modal Component for Adding/Editing Obstetric History
// function AddObstetricHistoryModal({
//   open,
//   onClose,
//   isEditing,
//   // editingIndex
// }: {
//   open: boolean;
//   onClose: () => void;
//   isEditing?: boolean;
//   editingIndex?: number | null;
// }) {
//   const { t } = useTranslation([obstetricHistoryNamespace]);
//   const store = useObstetricHistoryStore();
//   const [showCancelWarning, setShowCancelWarning] = useState(false);

//   useEffect(() => {
//     if (open && !isEditing) {
//       const nextPregnancyNo = store.ObstetricHistory.length + 1;
//       store.initializeModalFields(nextPregnancyNo.toString());
//     }
//   }, [open, store, store.ObstetricHistory.length, isEditing]);

//   const handleSave = async () => {
//     try {
//       await store.saveModalData();
//       onClose();
//     } catch (error) {
//       console.error("Failed to add obstetric history:", error);
//     }
//   };

//   const handleCancelClick = () => {
//     if (store.hasUnsavedModalChanges) {
//       setShowCancelWarning(true);
//     } else {
//       store.resetModalFields();
//       onClose();
//     }
//   };

//   const handleDiscardModalChanges = () => {
//     setShowCancelWarning(false);
//     store.resetModalFields();
//     onClose();
//   };

//   const handleStayInModal = () => {
//     setShowCancelWarning(false);
//   };

//   return (
//     <>
//       <ActionDialog
//         open={open}
//         onOpenChange={(isOpen) => {
//           if (!isOpen) {
//             handleCancelClick();
//           }
//         }}
//       >
//         <ActionDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//           <ActionDialogHeader>
//             <ActionDialogTitle>
//               {isEditing ? t("modal_edit_title") : t("modal_add_title")}
//             </ActionDialogTitle>
//             <ActionDialogCloseButton onClose={handleCancelClick} />
//           </ActionDialogHeader>

//           <Observer>
//             {() => (
//               <ActionDialogBody className="p-6">
//                 <div className="grid grid-cols-3 gap-4">
//                   {store.modalFields.pregnancyNo && (
//                     <TextFormField
//                       id="input-pregnancy-no"
//                       label={t("field_pregnancy_no_label")}
//                       placeholder={t("field_pregnancy_no_placeholder")}
//                       field={store.modalFields.pregnancyNo}
//                       disabled={true}
//                     />
//                   )}

//                   {store.modalFields.yearField && (
//                     <YearPicker
//                       id="input-year"
//                       label={t("field_year_label")}
//                       placeholder={t("field_year_placeholder")}
//                       field={store.modalFields.yearField}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.outcomeField && (
//                     <TextFormField
//                       id="input-outcome"
//                       label={t("field_outcome_label")}
//                       placeholder={t("field_outcome_placeholder")}
//                       field={store.modalFields.outcomeField}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.gestationalAgeField && (
//                     <TextFormField
//                       id="input-gestational-age"
//                       label={t("field_gestational_age_label")}
//                       placeholder={t("field_gestational_age_placeholder")}
//                       field={store.modalFields.gestationalAgeField}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.deliveryModeField && (
//                     <TextFormField
//                       id="input-delivery-mode"
//                       label={t("field_delivery_mode_label")}
//                       placeholder={t("field_delivery_mode_placeholder")}
//                       field={store.modalFields.deliveryModeField}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.babyGenderField && (
//                     <SelectFormField
//                       id="input-baby-gender"
//                       label={t("field_baby_gender_label")}
//                       placeholder={t("field_baby_gender_placeholder")}
//                       field={store.modalFields.babyGenderField}
//                       options={Gender.values}
//                       optionValue={(g: Gender) => g.value}
//                       optionLabel={(g: Gender) => g.label}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.babyWeightField && (
//                     <TextFormField
//                       id="input-baby-weight"
//                       label={t("field_baby_weight_label")}
//                       placeholder={t("field_baby_weight_placeholder")}
//                       field={store.modalFields.babyWeightField}
//                       inputFormatters={[
//                         decimalNumberFormatter(),
//                         lengthLimitingFormatter(9)
//                       ]}
//                       disabled={store.modalSaveState.isLoading}
//                     />
//                   )}

//                   {store.modalFields.risksField && (
//                     <div className="col-span-3">
//                       <TextareaFormField
//                         id="input-risks"
//                         label={t("field_risks_label")}
//                         placeholder={t("field_risks_placeholder")}
//                         field={store.modalFields.risksField}
//                         rows={3}
//                         disabled={store.modalSaveState.isLoading}
//                       />
//                     </div>
//                   )}

//                   {store.modalFields.remarksField && (
//                     <div className="col-span-3">
//                       <TextareaFormField
//                         id="input-remarks"
//                         label={t("field_remarks_label")}
//                         placeholder={t("field_remarks_placeholder")}
//                         field={store.modalFields.remarksField}
//                         rows={3}
//                         disabled={store.modalSaveState.isLoading}
//                       />
//                     </div>
//                   )}
//                 </div>
//               </ActionDialogBody>
//             )}
//           </Observer>

//           <Observer>
//             {() => (
//               <ActionDialogFooter>
//                 <Button
//                   variant="outline"
//                   onClick={handleCancelClick}
//                   disabled={store.modalSaveState.isLoading}
//                 >
//                   {t("button_cancel")}
//                 </Button>
//                 <SaveButton
//                   text={
//                     isEditing
//                       ? store.modalSaveState.isLoading
//                         ? t("button_saving")
//                         : t("button_save_changes")
//                       : store.modalSaveState.isLoading
//                         ? t("button_adding")
//                         : t("button_save")
//                   }
//                   onClick={handleSave}
//                   loading={store.modalSaveState.isLoading}
//                   disabled={store.modalSaveState.isLoading}
//                 />
//               </ActionDialogFooter>
//             )}
//           </Observer>
//         </ActionDialogContent>
//       </ActionDialog>

//       {/* Warning Dialog for Unsaved Changes in Modal */}
//       <ConfirmationDialog
//         open={showCancelWarning}
//         onOpenChange={setShowCancelWarning}
//         title={t("dialog_unsaved_changes_title")}
//         description={t("dialog_unsaved_modal_changes_description")}
//         confirmLabel={t("button_discard_changes")}
//         cancelLabel={t("button_stay_on_page")}
//         onConfirm={handleDiscardModalChanges}
//         onCancel={handleStayInModal}
//         variant="destructive"
//       />
//     </>
//   );
// }