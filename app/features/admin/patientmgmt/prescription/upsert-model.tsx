import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import type { PrescriptionDataStore } from "./data-provider";
import { MedIntakeTimingOptions } from "./types";
import { PrescriptionUpsertContext, PrescriptionUpsertStore, usePrescriptionUpsertStore } from "./upsert-store";

interface PrescriptionUpsertModelProps {
    store: PrescriptionDataStore;
    onClose: () => void;
}

//#region Main Component
export function PrescriptionUpsertModel({ store, onClose }: PrescriptionUpsertModelProps) {
    const upsertStore = useMemo(() => new PrescriptionUpsertStore(store), [store]);

    useEffect(() => {
        upsertStore.mount();
        return () => upsertStore.unmount();
    }, [upsertStore]);

    const handleSave = async () => {
        const result = await upsertStore.savePrescription();
        if (result) {
            onClose();
        }
    };

    return (
        <PrescriptionUpsertContext.Provider value={upsertStore}>
            <Observer>
                {() => (
                    <ActionDialog
                        open={true}
                        onOpenChange={(isOpen) => {
                            if (!isOpen) onClose();
                        }}
                    >
                        <ActionDialogContent className="max-w-2xl">
                            <PrescriptionUpsertHeader onClose={onClose} />
                            <PrescriptionUpsertBody />
                            <PrescriptionUpsertFooter onClose={onClose} onSave={handleSave} />
                        </ActionDialogContent>
                    </ActionDialog>
                )}
            </Observer>
        </PrescriptionUpsertContext.Provider>
    );
}
//#endregion

//#region Header
function PrescriptionUpsertHeader({ onClose }: { onClose: () => void }) {
    const upsertStore = usePrescriptionUpsertStore();
    return (
        <ActionDialogHeader>
            <ActionDialogTitle>
                {upsertStore.mode === "edit" ? "Edit Prescription" : "Add Prescription"}
            </ActionDialogTitle>
            <ActionDialogCloseButton onClose={onClose} />
        </ActionDialogHeader>
    );
}
//#endregion

//#region Body
function PrescriptionUpsertBody() {
    const upsertStore = usePrescriptionUpsertStore();
    return (
        <ActionDialogBody className="p-6">
            <div className="grid grid-cols-12 gap-4">
                {/* Medicine Name - Required */}
                <div className="col-span-12">
                    <TextFormField
                        id="input-med-name"
                        label="Medicine Name"
                        placeholder="Enter medicine name"
                        field={upsertStore.medName}
                        disabled={upsertStore.saveState.isLoading}
                        required
                    />
                </div>

                {/* Dose */}
                <div className="col-span-6">
                    <TextFormField
                        id="input-dose"
                        label="Dose"
                        placeholder="e.g., 500mg"
                        field={upsertStore.dose}
                        disabled={upsertStore.saveState.isLoading}
                    />
                </div>

                {/* Medicine Intake Timing */}
                <div className="col-span-6">
                    <SelectFormField
                        id="input-med-timing"
                        label="Medicine Intake Timing"
                        placeholder="Select timing"
                        field={upsertStore.medIntakeTiming as unknown as import("@/ui/forms/field-state").FieldState<{ value: string; label: string } | null>}
                        options={MedIntakeTimingOptions}
                        optionValue={(opt) => opt.value}
                        optionLabel={(opt) => opt.label}
                        disabled={upsertStore.saveState.isLoading}
                    />
                </div>

                {/* Frequency */}
                <div className="col-span-6">
                    <TextFormField
                        id="input-frequency"
                        label="Frequency"
                        placeholder="e.g., Twice daily"
                        field={upsertStore.frequency}
                        disabled={upsertStore.saveState.isLoading}
                    />
                </div>

                {/* Duration */}
                <div className="col-span-6">
                    <TextFormField
                        id="input-duration"
                        label="Duration"
                        placeholder="e.g., 7 days"
                        field={upsertStore.duration}
                        disabled={upsertStore.saveState.isLoading}
                    />
                </div>

                {/* Instructions */}
                <div className="col-span-12">
                    <TextareaFormField
                        id="input-instructions"
                        label="Instructions"
                        placeholder="Enter special instructions"
                        field={upsertStore.instructions}
                        rows={3}
                        disabled={upsertStore.saveState.isLoading}
                    />
                </div>
            </div>
        </ActionDialogBody>
    );
}
//#endregion

//#region Footer
function PrescriptionUpsertFooter({ onClose, onSave }: {
    onClose: () => void;
    onSave: () => void;
}) {
    const upsertStore = usePrescriptionUpsertStore();
    return (
        <ActionDialogFooter>
            <div className="flex justify-end gap-2">
                <Button
                    variant="outline"
                    onClick={onClose}
                    disabled={upsertStore.saveState.isLoading}
                >
                    Cancel
                </Button>
                <SaveButton
                    text={upsertStore.mode === "edit" ? "Update" : "Add"}
                    onClick={onSave}
                    loading={upsertStore.saveState.isLoading}
                    disabled={upsertStore.saveState.isLoading}
                />
            </div>
        </ActionDialogFooter>
    );
}
//#endregion
