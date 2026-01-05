// prescription-modal.tsx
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
import { alphanumericFormatter, frequencyFormatter } from "@/ui/input-formatters";

// Medicine Timing Options
const MEDICINE_TIMING_OPTIONS = [
    { value: "before_meal", label: "Before Meal" },
    { value: "after_meal", label: "After Meal" },
    { value: "with_meal", label: "With Meal" },
    { value: "empty_stomach", label: "Empty Stomach" },
    { value: "anytime", label: "Anytime" }
];

interface AddPrescriptionModalProps {
    store: PrescriptionStore;
    open: boolean;
    onClose: () => void;
    isEditing?: boolean;
    editingIndex?: number | null;
}

export function AddPrescriptionModal({
    store,
    open,
    onClose,
    isEditing,
    editingIndex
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
                            {isEditing ? "Edit Prescription" : "Add Prescription"}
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
                                                options={MEDICINE_TIMING_OPTIONS.map(opt => opt.value)}
                                                optionValue={(value) => value}
                                                optionLabel={(value) =>
                                                    MEDICINE_TIMING_OPTIONS.find(opt => opt.value === value)?.label || value
                                                }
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
                                                : "Add Prescription"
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