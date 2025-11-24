// obstetric-summary-section.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import {
  digitsOnlyFormatter,
  lengthLimitingFormatter
} from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { ConfirmationDialog } from "@/ui/components/alert-dialog";
// import { useObstetricHistoryStore } from "../context";

export function ObstetricSummarySection() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  useEffect(() => {
    if (!store.loadState.isLoaded) return;
    setIsEditingSummary(!store.hasSummaryData);
  }, [store.loadState.isLoaded, store.hasSummaryData]);

  const handleSaveSummary = async () => {
    const ok = await store.submitForm();
    if (ok !== false) {
      setIsEditingSummary(false);
    }
  };
  const handleCancelEdit = () => {
    if (store.hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      store.revertToInitialValues();
      setIsEditingSummary(false);
    }
  };

  const handleDiscardChanges = () => {
    setShowCancelWarning(false);
    store.revertToInitialValues();
    setIsEditingSummary(false);
  };

  const handleStayEditing = () => {
    setShowCancelWarning(false);
  };

  // const handleCancelEdit = () => {
  //   store.revertToInitialValues();
  //   setIsEditingSummary(false);
  // };

  const handleSaveChanges = async () => {
    if (!store.validateSummaryFields()) return;
    const ok = await store.submitForm();
    if (ok !== false) {
      setIsEditingSummary(false);
    }
  };

  return (
    <>
    <DetailPanelCard>
      <DetailPanelHeader>
        <div className="flex justify-between items-center">
          <DetailPanelTitle>{t("section_summary_title")}</DetailPanelTitle>
          <Observer>
            {() => {
              if (store.hasSummaryData && !isEditingSummary) {
                return (
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setIsEditingSummary(true)}
                    disabled={store.submitState.isLoading}
                  >
                    {t("button_edit")}
                  </Button>
                );
              }

              if (isEditingSummary && store.hasSummaryData) {
                return (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={store.submitState.isLoading}
                    >
                      {t("button_cancel")}
                    </Button>
                    <SaveButton
                      text={
                        store.submitState.isLoading
                          ? t("button_saving")
                          : t("button_save_changes")
                      }
                      type="button"
                      onClick={handleSaveChanges}
                      loading={store.submitState.isLoading}
                      disabled={store.submitState.isLoading}
                    />
                  </div>
                );
              }

              if (!store.hasSummaryData) {
                return (
                  <SaveButton
                    text={
                      store.submitState.isLoading
                        ? t("button_saving")
                        : t("button_save")
                    }
                    type="button"
                    onClick={handleSaveSummary}
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                  />
                );
              }

              return null;
            }}
          </Observer>
        </div>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <Observer>
          {() => (
            <div className="flex gap-6">
              <TextFormField
                label={t("field_gravida_label")}
                field={store.gravida}
                placeholder={t("field_gravida_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_para_label")}
                field={store.para}
                placeholder={t("field_para_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_full_term_label")}
                field={store.totalTermBirths}
                placeholder={t("field_full_term_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_preterm_birth_label")}
                field={store.totalPretermBirths}
                placeholder={t("field_preterm_birth_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_miscarriages_label")}
                field={store.totalMiscarriages}
                placeholder={t("field_miscarriages_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_abortions_label")}
                field={store.totalAbortions}
                placeholder={t("field_abortions_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />

              <TextFormField
                label={t("field_living_children_label")}
                field={store.totalLivingChildren}
                placeholder={t("field_living_children_placeholder")}
                className="col-span-1"
                inputFormatters={[
                  digitsOnlyFormatter(),
                  lengthLimitingFormatter(3)
                ]}
                disabled={
                  (store.hasSummaryData && !isEditingSummary) ||
                  store.submitState.isLoading
                }
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>

    </DetailPanelCard>
        <ConfirmationDialog
      open={showCancelWarning}
      onOpenChange={setShowCancelWarning}
      title={t("dialog_unsaved_changes_title")}
      description={t("dialog_unsaved_summary_changes_description")}
      confirmLabel={t("button_discard_changes")}
      cancelLabel={t("button_keep_editing")}
      onConfirm={handleDiscardChanges}
      onCancel={handleStayEditing}
      variant="destructive"
    />

    </>
  );
}

// // obstetric-summary-section.tsx
// import { SaveButton } from "@/features/shared/components/button/save-button";
// import {
//   DetailPanelCard,
//   DetailPanelContent,
//   DetailPanelHeader,
//   DetailPanelTitle
// } from "@/features/shared/components/card/detail-panel-card";
// import { Button } from "@/ui/components/button";
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import {
//   digitsOnlyFormatter,
//   lengthLimitingFormatter
// } from "@/ui/input-formatters";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { obstetricHistoryNamespace } from "@/i18n/namespaces";
// import { useObstetricHistoryStore } from "./context";
// // import { useObstetricHistoryStore } from "../context";

// export function ObstetricSummarySection() {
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
