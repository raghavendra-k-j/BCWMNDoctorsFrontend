//add-obstetric-history-modal.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Gender } from "@/domain/common/models/gender";
import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { YearPicker } from "@/ui/components/date-field/year-picker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { lengthLimitingFormatter } from "@/ui/input-formatters";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";


interface AddObstetricHistoryModalProps {
  open: boolean;
  onClose: () => void;
  isEditing?: boolean;
  editingIndex?: number | null;
}

export function AddObstetricHistoryModal({
  open,
  onClose,
  isEditing,
}: AddObstetricHistoryModalProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const prevOpenRef = useRef(open);

  useEffect(() => {
    // Only initialize when modal opens (transitions from closed to open)
    // and only if NOT in editing mode
    if (open && !prevOpenRef.current && !isEditing) {
      const nextPregnancyNo = store.ObstetricHistory.length + 1;
      store.initializeModalFields(nextPregnancyNo.toString());
    }
    prevOpenRef.current = open;
  }, [open, isEditing, store]);

  const handleSave = async () => {
    try {
      await store.saveModalData();
      onClose();
    } catch (error) {
      console.error("Failed to add obstetric history:", error);
    }
  };

  const handleCancelClick = () => {
    if (store.hasUnsavedModalChanges) {
      setShowCancelWarning(true);
    } else {
      store.resetModalFields();
      onClose();
    }
  };

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false);
    store.resetModalFields();
    onClose();
  };

  const handleStayInModal = () => {
    setShowCancelWarning(false);
  };

  return (
    <>
      <ActionDialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancelClick();
          }
        }}
      >
        <ActionDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? t("modal_edit_title") : t("modal_add_title")}
            </ActionDialogTitle>
            <ActionDialogCloseButton onClose={handleCancelClick} />
          </ActionDialogHeader>

          <Observer>
            {() => (
<ActionDialogBody className="p-6">
  <div className="grid grid-cols-12 gap-4">
 
    {store.modalFields.pregnancyNo && (
      <div className="col-span-4">
        <TextFormField
          id="input-pregnancy-no"
          label={t("field_pregnancy_no_label")}
          placeholder={t("field_pregnancy_no_placeholder")}
          field={store.modalFields.pregnancyNo}
          disabled={true}
        />
      </div>
    )}

    {store.modalFields.yearField && (
      <div className="col-span-4">
        <YearPicker
          id="input-year"
          label={t("field_year_label")}
          placeholder={t("field_year_placeholder")}
          field={store.modalFields.yearField}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.outcomeField && (
      <div className="col-span-4">
        <TextFormField
          id="input-outcome"
          label={t("field_outcome_label")}
          placeholder={t("field_outcome_placeholder")}
          field={store.modalFields.outcomeField}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.gestationalAgeField && (
      <div className="col-span-3">
        <TextFormField
          id="input-gestational-age"
          label={t("field_gestational_age_label")}
          placeholder={t("field_gestational_age_placeholder")}
          field={store.modalFields.gestationalAgeField}
          disabled={store.modalSaveState.isLoading}
           inputFormatters={[
            decimalNumberFormatter(),
            lengthLimitingFormatter(9)
          ]}
        />
      </div>
    )}

    {store.modalFields.deliveryModeField && (
      <div className="col-span-3">
        <TextFormField
          id="input-delivery-mode"
          label={t("field_delivery_mode_label")}
          placeholder={t("field_delivery_mode_placeholder")}
          field={store.modalFields.deliveryModeField}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.babyGenderField && (
      <div className="col-span-3">
        <SelectFormField
          id="input-baby-gender"
          label={t("field_baby_gender_label")}
          placeholder={t("field_baby_gender_placeholder")}
          field={store.modalFields.babyGenderField}
          options={Gender.values}
          optionValue={(g: Gender) => g.value}
          optionLabel={(g: Gender) => g.label}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.babyWeightField && (
      <div className="col-span-3">
        <TextFormField
          id="input-baby-weight"
          label={t("field_baby_weight_label")}
          placeholder={t("field_baby_weight_placeholder")}
          field={store.modalFields.babyWeightField}
          inputFormatters={[
            decimalNumberFormatter(),
            lengthLimitingFormatter(9)
          ]}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.risksField && (
      <div className="col-span-12">
        <TextareaFormField
          id="input-risks"
          label={t("field_risks_label")}
          placeholder={t("field_risks_placeholder")}
          field={store.modalFields.risksField}
          rows={3}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}

    {store.modalFields.remarksField && (
      <div className="col-span-12">
        <TextareaFormField
          id="input-remarks"
          label={t("field_remarks_label")}
          placeholder={t("field_remarks_placeholder")}
          field={store.modalFields.remarksField}
          rows={3}
          disabled={store.modalSaveState.isLoading}
        />
      </div>
    )}
  </div>
</ActionDialogBody>
              // <ActionDialogBody className="p-6">
              //   <div className="grid grid-cols-3 gap-4">
               
              //     {store.modalFields.pregnancyNo && (
              //       <div className="col-span-1">
              //       <TextFormField
              //         id="input-pregnancy-no"
              //         label={t("field_pregnancy_no_label")}
              //         placeholder={t("field_pregnancy_no_placeholder")}
              //         field={store.modalFields.pregnancyNo}
              //         disabled={true}
              //       />
              //       </div>
              //     )}

              //     {store.modalFields.yearField && (
              //       <YearPicker
              //         id="input-year"
              //         label={t("field_year_label")}
              //         placeholder={t("field_year_placeholder")}
              //         field={store.modalFields.yearField}
              //         disabled={store.modalSaveState.isLoading}
                    
              //       />
              //     )}

              //     {store.modalFields.outcomeField && (
              //       <TextFormField
              //         id="input-outcome"
              //         label={t("field_outcome_label")}
              //         placeholder={t("field_outcome_placeholder")}
              //         field={store.modalFields.outcomeField}
              //         disabled={store.modalSaveState.isLoading}
              //       />
              //     )}

              //     {store.modalFields.gestationalAgeField && (
              //       <TextFormField
              //         id="input-gestational-age"
              //         label={t("field_gestational_age_label")}
              //         placeholder={t("field_gestational_age_placeholder")}
              //         field={store.modalFields.gestationalAgeField}
              //         disabled={store.modalSaveState.isLoading}
              //       />
              //     )}

              //     {store.modalFields.deliveryModeField && (
              //       <TextFormField
              //         id="input-delivery-mode"
              //         label={t("field_delivery_mode_label")}
              //         placeholder={t("field_delivery_mode_placeholder")}
              //         field={store.modalFields.deliveryModeField}
              //         disabled={store.modalSaveState.isLoading}
              //       />
              //     )}

              //     {store.modalFields.babyGenderField && (
              //       <SelectFormField
              //         id="input-baby-gender"
              //         label={t("field_baby_gender_label")}
              //         placeholder={t("field_baby_gender_placeholder")}
              //         field={store.modalFields.babyGenderField}
              //         options={Gender.values}
              //         optionValue={(g: Gender) => g.value}
              //         optionLabel={(g: Gender) => g.label}
              //         disabled={store.modalSaveState.isLoading}
              //       />
              //     )}

              //     {store.modalFields.babyWeightField && (
              //       <TextFormField
              //         id="input-baby-weight"
              //         label={t("field_baby_weight_label")}
              //         placeholder={t("field_baby_weight_placeholder")}
              //         field={store.modalFields.babyWeightField}
              //         inputFormatters={[
              //           decimalNumberFormatter(),
              //           lengthLimitingFormatter(9)
              //         ]}
              //         disabled={store.modalSaveState.isLoading}
              //       />
              //     )}

              //     {store.modalFields.risksField && (
              //       <div className="col-span-3">
              //         <TextareaFormField
              //           id="input-risks"
              //           label={t("field_risks_label")}
              //           placeholder={t("field_risks_placeholder")}
              //           field={store.modalFields.risksField}
              //           rows={3}
              //           disabled={store.modalSaveState.isLoading}
              //         />
              //       </div>
              //     )}

              //     {store.modalFields.remarksField && (
              //       <div className="col-span-3">
              //         <TextareaFormField
              //           id="input-remarks"
              //           label={t("field_remarks_label")}
              //           placeholder={t("field_remarks_placeholder")}
              //           field={store.modalFields.remarksField}
              //           rows={3}
              //           disabled={store.modalSaveState.isLoading}
              //         />
              //       </div>
              //     )}
              //   </div>
              // </ActionDialogBody>
            )}
          </Observer>

          <Observer>
            {() => (
              <ActionDialogFooter>
                <Button
                  variant="outline"
                  onClick={handleCancelClick}
                  disabled={store.modalSaveState.isLoading}
                >
                  {t("button_cancel")}
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? store.modalSaveState.isLoading
                        ? t("button_saving")
                        : t("button_save_changes")
                      : store.modalSaveState.isLoading
                        ? t("button_adding")
                        : t("button_save")
                  }
                  onClick={handleSave}
                  loading={store.modalSaveState.isLoading}
                  disabled={store.modalSaveState.isLoading}
                />
              </ActionDialogFooter>
            )}
          </Observer>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes in Modal */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("dialog_unsaved_changes_title")}
        description={t("dialog_unsaved_modal_changes_description")}
        confirmLabel={t("button_discard_changes")}
        cancelLabel={t("button_stay_on_page")}
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}