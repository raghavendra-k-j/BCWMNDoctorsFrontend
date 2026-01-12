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
// import { YearPicker } from "@/ui/components/date-field/year-picker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { lengthLimitingFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { YearFormField } from "@/ui/components/date-field/year-picker";
import { CONCEPTION_METHOD_OPTIONS, MODE_OF_DELIVERY_OPTIONS } from "./config";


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
        <ActionDialogContent className="max-w-2xl min-h-60 h-full max-h-[700px]">
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? t("modals.edit.title") : t("modals.add.title")}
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
                        label={t("fields.pregnancy_no.label")}
                        placeholder={t("fields.pregnancy_no.placeholder")}
                        field={store.modalFields.pregnancyNo}
                        disabled={true}
                      />
                    </div>
                  )}

                  {store.modalFields.yearField && (
                    <div className="col-span-4">
                      <YearFormField
                        id="input-year"
                        label={t("fields.year.label")}
                        placeholder={t("fields.year.placeholder")}
                        field={store.modalFields.yearField}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.conceptionMethodField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-conception-method"
                        label="Conception"
                        placeholder="Select method..."
                        field={store.modalFields.conceptionMethodField}
                        options={Array.from(CONCEPTION_METHOD_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.numberOfFetusField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-number-of-fetus"
                        label="# of Fetus"
                        placeholder="1"
                        field={store.modalFields.numberOfFetusField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}


                  {store.modalFields.gestationalAgeField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-gestational-age"
                        label={t("fields.gestational_age.label")}
                        placeholder={t("fields.gestational_age.placeholder")}
                        field={store.modalFields.gestationalAgeField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}

                  {store.modalFields.deliveryModeField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-delivery-mode"
                        label={t("fields.delivery_mode.label")}
                        placeholder={t("fields.delivery_mode.placeholder")}
                        field={store.modalFields.deliveryModeField}
                        options={Array.from(MODE_OF_DELIVERY_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.outcomeField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-outcome"
                        label={t("fields.outcome.label")}
                        placeholder={t("fields.outcome.placeholder")}
                        field={store.modalFields.outcomeField}
                        disabled={store.modalSaveState.isLoading}

                      />
                    </div>
                  )}
                  {store.modalFields.babyGenderField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-baby-gender"
                        label={t("fields.baby_gender.label")}
                        placeholder={t("fields.baby_gender.placeholder")}
                        field={store.modalFields.babyGenderField}
                        options={Gender.values}
                        optionValue={(g: Gender) => g.value}
                        optionLabel={(g: Gender) => g.label}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.babyWeightField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-baby-weight"
                        label={t("fields.baby_weight.label")}
                        placeholder={t("fields.baby_weight.placeholder")}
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
                        label={t("fields.risks.label")}
                        placeholder={t("fields.risks.placeholder")}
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
                        label={t("fields.remarks.label")}
                        placeholder={t("fields.remarks.placeholder")}
                        field={store.modalFields.remarksField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}
                </div>
              </ActionDialogBody>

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
                  {t("actions.cancel")}
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? store.modalSaveState.isLoading
                        ? t("actions.saving")
                        : t("actions.save_changes")
                      : store.modalSaveState.isLoading
                        ? t("actions.adding")
                        : t("actions.save")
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
        title={t("dialogs.unsaved.title")}
        description={t("dialogs.unsaved.modal_description")}
        confirmLabel={t("actions.discard")}
        cancelLabel={t("actions.stay")}
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}