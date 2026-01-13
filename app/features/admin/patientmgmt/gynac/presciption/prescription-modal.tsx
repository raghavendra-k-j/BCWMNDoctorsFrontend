// prescription-modal.tsx
<<<<<<< HEAD
import { SaveButton } from '@/features/shared/components/button/save-button'
import { Button } from '@/ui/components/button'
import { TextFormField } from '@/ui/components/text-field/text-form-field'
import { SelectFormField } from '@/ui/components/select-field/select-form-field'
import { TextareaFormField } from '@/ui/components/textarea-field/textarea-form-field'
import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from '@/ui/components/dialog/action-dialog'
import { ConfirmationDialog } from '@/ui/components/alert-dialog/confirmation-dialog'
import { Observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import type { PrescriptionStore } from './prescription-store'
import {
  alphanumericFormatter,
  frequencyFormatter
} from '@/ui/input-formatters'
import { MedicineTiming } from '@/domain/common/models/gyanerecord'
import { RecordButton, type TranscribeResult } from '@/features/transcribe'
import { Mic } from 'lucide-react'
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";

export function generatePrescriptionPrompt(): string {
  return `You are a medical transcription assistant. Extract structured medicine prescription data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields:
- medicineName: string
- dose: string (e.g., "500mg", "1 tab")
- medIntakeTiming: one of ["before_meal", "after_meal", "with_meal", "empty_stomach", "anytime"]
- frequency: string in format "0-1-1-0" or similar
- durationValue: string (number)
- durationUnit: one of ["days", "weeks", "months", "years"]
- instructions: string (any special instructions)

Example: "Paracetamol 500mg twice daily for 5 days after meal"
Response: {"medicineName": "Paracetamol", "dose": "500mg", "medIntakeTiming": "after_meal", "frequency": "1-0-1", "durationValue": "5", "durationUnit": "days"}

IMPORTANT: Return ONLY the JSON object.`
}

interface AddPrescriptionModalProps {
  store: PrescriptionStore
  open: boolean
  onClose: () => void
  isEditing?: boolean
  editingIndex?: number | null
  entityName?: string
}

export function AddPrescriptionModal({
  store,
  open,
  onClose,
  isEditing,
  editingIndex,
  entityName = 'Prescription'
}: AddPrescriptionModalProps) {
  const { t } = useTranslation(prescriptionNamespace);
  const [showCancelWarning, setShowCancelWarning] = useState(false)
  const prevOpenRef = useRef(open)

  useEffect(() => {
    // Only initialize when modal opens and NOT in editing mode
    if (open && !prevOpenRef.current && !isEditing) {
      store.initializePrescriptionModalFields()
    }
    prevOpenRef.current = open
  }, [open, isEditing, store])

  const handleSave = async () => {
    try {
      const success = await store.savePrescriptionModalData(editingIndex)
      if (success) {
        onClose()
      }
    } catch (error) {
      console.error('Failed to save prescription:', error)
    }
  }

  const handleCancelClick = () => {
    if (store.hasUnsavedPrescriptionModalChanges) {
      setShowCancelWarning(true)
    } else {
      store.resetPrescriptionModalFields()
      onClose()
    }
  }

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false)
    store.resetPrescriptionModalFields()
    onClose()
  }

  const handleStayInModal = () => {
    setShowCancelWarning(false)
  }

  const handleTranscriptionResult = (result: TranscribeResult) => {
    const text = result.data._text?.trim()
    if (!text) return

    try {
      let jsonStr = text
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch) {
        jsonStr = jsonMatch[1].trim()
      }

      const data = JSON.parse(jsonStr)

      if (data.medicineName && store.prescriptionModalFields.medicineName) {
        store.prescriptionModalFields.medicineName.set(data.medicineName)
      }
      if (data.dose && store.prescriptionModalFields.dose) {
        store.prescriptionModalFields.dose.set(data.dose)
      }
      if (
        data.medIntakeTiming &&
        store.prescriptionModalFields.medIntakeTiming
      ) {
        store.prescriptionModalFields.medIntakeTiming.set(data.medIntakeTiming)
      }
      if (data.frequency && store.prescriptionModalFields.frequency) {
        store.prescriptionModalFields.frequency.set(data.frequency)
      }
      if (data.durationValue && store.prescriptionModalFields.durationValue) {
        store.prescriptionModalFields.durationValue.set(data.durationValue)
      }
      if (data.durationUnit && store.prescriptionModalFields.durationUnit) {
        store.prescriptionModalFields.durationUnit.set(data.durationUnit)
      }
      if (data.instructions && store.prescriptionModalFields.instructions) {
        store.prescriptionModalFields.instructions.set(data.instructions)
      }
    } catch (e) {
      console.error('Failed to parse prescription transcription:', e)
    }
  }

  return (
    <>
      <ActionDialog
        open={open}
        onOpenChange={isOpen => {
          if (!isOpen) {
            handleCancelClick()
          }
        }}
      >
        <ActionDialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto'>
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? t("modal.edit.title", { entityName }) : t("modal.add.title", { entityName })}
            </ActionDialogTitle>
            <div className='h-9 w-9 flex items-center justify-end'>
              <RecordButton
                prompt={generatePrescriptionPrompt()}
                onResult={handleTranscriptionResult}
              />
              <ActionDialogCloseButton onClose={handleCancelClick} />
            </div>
          </ActionDialogHeader>

          <Observer>
            {() => (
              <ActionDialogBody className='p-6'>
                <div className='grid grid-cols-12 gap-4'>
                  {store.prescriptionModalFields.medicineName && (
                    <div className='col-span-12'>
                      <TextFormField
                        id='input-medicine-name'
                        label={t("modal.fields.medicine.name")}
                        placeholder={t("modal.placeholders.medicine.name")}
                        field={store.prescriptionModalFields.medicineName}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.dose && (
                    <div className='col-span-6'>
                      <TextFormField
                        id='input-dose'
                        label={t("modal.fields.dose")}
                        placeholder={t("modal.placeholders.dose")}
                        field={store.prescriptionModalFields.dose}
                        disabled={store.prescriptionModalSaveState.isLoading}
                        inputFormatters={[alphanumericFormatter()]}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.medIntakeTiming && (
                    <div className='col-span-6'>
                      <SelectFormField
                        id='input-medicine-timing'
                        label={t("modal.fields.timing")}
                        placeholder={t("modal.placeholders.timing")}
                        field={
                          store.prescriptionModalFields.medIntakeTiming as any
                        }
                        options={MedicineTiming.getValues()}
                        optionValue={(value: string) => value}
                        optionLabel={(value: string) =>
                          t(`labels.${value.replace('_', '.')}`)
                        }
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.frequency && (
                    <div className='col-span-6'>
                      <TextFormField
                        id='input-frequency'
                        label={t("modal.fields.frequency")}
                        placeholder={t("modal.placeholders.frequency")}
                        field={store.prescriptionModalFields.frequency}
                        disabled={store.prescriptionModalSaveState.isLoading}
                        inputFormatters={[frequencyFormatter()]}
                      />
                    </div>
                  )}

                  {store.prescriptionModalFields.durationValue &&
                    store.prescriptionModalFields.durationUnit && (
                      <div className='col-span-6'>
                        <div className='grid grid-cols-12 gap-2'>
                          <div className='col-span-8'>
                            <TextFormField
                              id='input-duration-value'
                              label={t("modal.fields.duration")}
                              placeholder={t("modal.placeholders.duration")}
                              field={
                                store.prescriptionModalFields.durationValue
                              }
                              disabled={
                                store.prescriptionModalSaveState.isLoading
                              }
                            />
                          </div>
                          <div className='col-span-4'>
                            <SelectFormField
                              id='input-duration-unit'
                              label={t("modal.fields.unit")}
                              placeholder={t("modal.placeholders.unit")}
                              field={
                                store.prescriptionModalFields
                                  .durationUnit as any
                              }
                              options={['days', 'weeks', 'months', 'years']}
                              optionValue={value => value}
                              optionLabel={value => t(`units.${value}`)}
                              disabled={
                                store.prescriptionModalSaveState.isLoading
                              }
                              onValueChange={() => {
                                store.prescriptionModalFields.durationValue?.validate()
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    )}

                  {store.prescriptionModalFields.instructions && (
                    <div className='col-span-12'>
                      <TextareaFormField
                        id='input-instructions'
                        label={t("modal.fields.instructions")}
                        placeholder={t("modal.placeholders.instructions")}
                        field={store.prescriptionModalFields.instructions}
                        rows={3}
                        disabled={store.prescriptionModalSaveState.isLoading}
                      />
                    </div>
                  )}
                </div>
              </ActionDialogBody>
            )}
          </Observer>

          <Observer>
            {() => (
              <ActionDialogFooter className='flex  items-center gap-2'>
                {/* <div className="flex items-center gap-2">

                                </div> */}

                <div className='flex gap-3'>
                  <Button
                    variant='outline'
                    onClick={handleCancelClick}
                    disabled={store.prescriptionModalSaveState.isLoading}
                  >
                    {t("modal.actions.cancel")}
                  </Button>
                  <SaveButton
                    text={
                      isEditing
                        ? store.prescriptionModalSaveState.isLoading
                          ? t("modal.actions.saving")
                          : t("modal.actions.save")
                        : store.prescriptionModalSaveState.isLoading
                          ? t("modal.actions.adding")
                          : t("modal.actions.add", { entityName })
                    }
                    onClick={handleSave}
                    type='button'
                    loading={store.prescriptionModalSaveState.isLoading}
                    disabled={store.prescriptionModalSaveState.isLoading}
                  />
                </div>
              </ActionDialogFooter>
            )}
          </Observer>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes in Modal */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("modal.unsaved.title")}
        description={t("modal.unsaved.description")}
        confirmLabel={t("modal.unsaved.confirm")}
        cancelLabel={t("modal.unsaved.cancel")}
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant='destructive'
      />
    </>
  )
}
=======
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import type { PrescriptionStore } from "./prescription-store";
import { alphanumericFormatter } from "@/ui/input-formatters";
import { MedicineTiming } from "@/domain/common/models/gyanerecord";
import { frequencyFormatter } from "@/ui/input-formatters/base-formatters";


interface AddPrescriptionModalProps {
    store: PrescriptionStore;
    open: boolean;
    onClose: () => void;
    isEditing?: boolean;
    editingIndex?: number | null;
    entityName?: string;
}

export function AddPrescriptionModal({
    store,
    open,
    onClose,
    isEditing,
    editingIndex,
    entityName = "Prescription"
}: AddPrescriptionModalProps) {
    const [showCancelWarning, setShowCancelWarning] = useState(false);
    const prevOpenRef = useRef(open);

    useEffect(() => {
        // Only initialize when modal opens and NOT in editing mode
        if (open && !prevOpenRef.current && !isEditing) {
            store.initializePrescriptionModalFields();
        }
        prevOpenRef.current = open;
    }, [open, isEditing, store]);

    const handleSave = async () => {
        try {
            const success = await store.savePrescriptionModalData(editingIndex);
            if (success) {
                onClose();
            }
        } catch (error) {
            console.error("Failed to save prescription:", error);
        }
    };

    const handleCancelClick = () => {
        if (store.hasUnsavedPrescriptionModalChanges) {
            setShowCancelWarning(true);
        } else {
            store.resetPrescriptionModalFields();
            onClose();
        }
    };

    const handleDiscardModalChanges = () => {
        setShowCancelWarning(false);
        store.resetPrescriptionModalFields();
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
                <ActionDialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <ActionDialogHeader>
                        <ActionDialogTitle>
                            {isEditing ? `Edit ${entityName}` : `Add ${entityName}`}
                        </ActionDialogTitle>
                        <ActionDialogCloseButton onClose={handleCancelClick} />
                    </ActionDialogHeader>

                    <Observer>
                        {() => (
                            <ActionDialogBody className="p-6">
                                <div className="grid grid-cols-12 gap-4">
                                    {store.prescriptionModalFields.medicineName && (
                                        <div className="col-span-12">
                                            <TextFormField
                                                id="input-medicine-name"
                                                label="Medicine Name"
                                                placeholder="Enter medicine name"
                                                field={store.prescriptionModalFields.medicineName}
                                                disabled={store.prescriptionModalSaveState.isLoading}
                                            />
                                        </div>
                                    )}

                                    {store.prescriptionModalFields.dose && (
                                        <div className="col-span-6">
                                            <TextFormField
                                                id="input-dose"
                                                label="Dose"
                                                placeholder="500mg"
                                                field={store.prescriptionModalFields.dose}
                                                disabled={store.prescriptionModalSaveState.isLoading}

                                                inputFormatters={[alphanumericFormatter()]}
                                            />
                                        </div>
                                    )}

                                    {store.prescriptionModalFields.medIntakeTiming && (
                                        <div className="col-span-6">
                                            <SelectFormField
                                                id="input-medicine-timing"
                                                label="Medicine Timing"
                                                placeholder="Select timing"
                                                field={store.prescriptionModalFields.medIntakeTiming as any}
                                                options={MedicineTiming.getValues()}
                                                optionValue={(value: string) => value}
                                                optionLabel={(value: string) => MedicineTiming.getLabel(value)}
                                                disabled={store.prescriptionModalSaveState.isLoading}
                                            />
                                        </div>
                                    )}

                                    {store.prescriptionModalFields.frequency && (
                                        <div className="col-span-6">
                                            <TextFormField
                                                id="input-frequency"
                                                label="Frequency"
                                                placeholder="0-1-1-0"
                                                field={store.prescriptionModalFields.frequency}
                                                disabled={store.prescriptionModalSaveState.isLoading}
                                                inputFormatters={[frequencyFormatter()]}
                                            />
                                        </div>
                                    )}

                                    {store.prescriptionModalFields.durationValue && store.prescriptionModalFields.durationUnit && (
                                        <div className="col-span-6">
                                            <div className="grid grid-cols-12 gap-2">
                                                <div className="col-span-8">
                                                    <TextFormField
                                                        id="input-duration-value"
                                                        label="Duration"
                                                        placeholder="30"
                                                        field={store.prescriptionModalFields.durationValue}
                                                        disabled={store.prescriptionModalSaveState.isLoading}
                                                    />
                                                </div>
                                                <div className="col-span-4">
                                                    <SelectFormField
                                                        id="input-duration-unit"
                                                        label="Unit"
                                                        placeholder="Unit"
                                                        field={store.prescriptionModalFields.durationUnit as any}
                                                        options={["days", "weeks", "months", "years"]}
                                                        optionValue={(value) => value}
                                                        optionLabel={(value) => value}
                                                        disabled={store.prescriptionModalSaveState.isLoading}
                                                        onValueChange={() => {
                                                            store.prescriptionModalFields.durationValue?.validate();
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {store.prescriptionModalFields.instructions && (
                                        <div className="col-span-12">
                                            <TextareaFormField
                                                id="input-instructions"
                                                label="Instructions"
                                                placeholder="Enter special instructions"
                                                field={store.prescriptionModalFields.instructions}
                                                rows={3}
                                                disabled={store.prescriptionModalSaveState.isLoading}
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
                                    disabled={store.prescriptionModalSaveState.isLoading}
                                >
                                    Cancel
                                </Button>
                                <SaveButton
                                    text={
                                        isEditing
                                            ? store.prescriptionModalSaveState.isLoading
                                                ? "Saving..."
                                                : "Save Changes"
                                            : store.prescriptionModalSaveState.isLoading
                                                ? "Adding..."
                                                : `Add ${entityName}`
                                    }
                                    onClick={handleSave}
                                    type="button"
                                    loading={store.prescriptionModalSaveState.isLoading}
                                    disabled={store.prescriptionModalSaveState.isLoading}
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
                title="Unsaved Changes"
                description="You have unsaved changes. Are you sure you want to discard them?"
                confirmLabel="Discard Changes"
                cancelLabel="Stay"
                onConfirm={handleDiscardModalChanges}
                onCancel={handleStayInModal}
                variant="destructive"
            />
        </>
    );
}
>>>>>>> origin/feature/medical-history
