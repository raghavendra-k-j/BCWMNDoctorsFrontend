import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions } from "@/domain/prescriptions/services/prescription-service";
import { RecordButton } from "@/features/transcribe";
import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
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
import { digitsOnlyFormatter, sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { PrescriptionEditable } from "./models";
import { PrescriptionUpsertContext, PrescriptionUpsertStore, usePrescriptionUpsertStore } from "./upsert-store";
import { buildPrescriptionPrompt } from "./utils";

type MedicineIntakeTimingOption = ReturnType<typeof getMedicineIntakeTimingOptions>[number];
type MedicineDurationUnitOption = ReturnType<typeof getMedicineDurationUnitOptions>[number];

interface PrescriptionUpsertModelProps {
    existingPrescription: PrescriptionEditable | null;
    onClose: () => void;
    onSave: (data: PrescriptionEditable, isEdit: boolean) => void;
}

/**
 * Entry point dialog for capturing or modifying patient medication instructions.
 * Wraps local mutable state context over the presentation form markup.
 */
export function PrescriptionUpsertModel({ existingPrescription, onClose, onSave }: PrescriptionUpsertModelProps) {
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace,])
    const store = useMemo(() => new PrescriptionUpsertStore({
        t: t,
        existingPrescription: existingPrescription,
        onSave: onSave,
        onClose: onClose,
    }), [existingPrescription, onSave, onClose]);

    useEffect(() => {
        store.mount();
    }, [store]);

    return (
        <PrescriptionUpsertContext.Provider value={store}>
            <Observer>
                {() => (
                    <ActionDialog
                        open={true}
                        onOpenChange={(isOpen) => { if (!isOpen) onClose(); }}
                    >
                        <ActionDialogContent className="max-w-3xl">
                            <Header onClose={onClose} />
                            <FormContent />
                            <Footer />
                        </ActionDialogContent>
                    </ActionDialog>
                )}
            </Observer>
        </PrescriptionUpsertContext.Provider>
    );
}
//#endregion

/**
 * Renders the top title bar alongside the intelligent voice transcription control.
 * Modulates the header text string based on active creation vs. edit workflow.
 */
function Header({ onClose }: { onClose: () => void }) {
    const store = usePrescriptionUpsertStore();
    return (
        <ActionDialogHeader>
            <ActionDialogTitle>
                {store.mode === "create" ? store.t("upsertCurrentMedications.titleAdd") : store.t("upsertCurrentMedications.titleEdit")}
            </ActionDialogTitle>
            <div className="flex items-center gap-2">
                <RecordButton
                    prompt={buildPrescriptionPrompt}
                    onResult={(result) => store.applyPrescriptionTranscription(result)}
                />
                <ActionDialogCloseButton onClose={onClose} />
            </div>
        </ActionDialogHeader>
    );
}
//#endregion

/**
 * Lays out the interactive input grid binding directly to the MobX store fields.
 * Distributes vertical spacing and input boundaries for complex dosage data entry.
 */
function FormContent() {
    const store = usePrescriptionUpsertStore();
    return (
        <ActionDialogBody className="p-6">
            <div className="grid grid-cols-12 gap-4">

                {/* Medicine Name  */}
                <div className="col-span-12">
                    <TextFormField
                        id="input-medicine-name"
                        label={store.t("fields.medicineName.label")}
                        placeholder={store.t("fields.medicineName.placeholder")}
                        field={store.medicineName}
                        required
                        inputFormatters={[sentenceTextFormatter()]}
                    />
                </div>

                {/* Dose */}
                <div className="col-span-6">
                    <TextFormField
                        id="input-dose"
                        label={store.t("fields.dose.label")}
                        placeholder={store.t("fields.dose.placeholder")}
                        field={store.dose}
                    />
                </div>

                {/* Medicine Intake Timing */}
                <div className="col-span-6">
                    <SelectFormField<MedicineIntakeTimingOption | null>
                        id="input-medicine-intake-time"
                        label={store.t("fields.medicineIntakeTime.label")}
                        placeholder={store.t("fields.medicineIntakeTime.placeholder")}
                        field={store.medicineIntakeTime}
                        options={getMedicineIntakeTimingOptions()}
                        optionValue={(opt) => opt != null ? opt.value : null}
                        optionLabel={(opt) => opt != null ? opt.label : null}
                    />
                </div>

                {/* Frequency */}
                <div className="col-span-6">
                    <TextFormField
                        id="input-frequency"
                        label={store.t("fields.frequency.label")}
                        placeholder={store.t("fields.frequency.placeholder")}
                        field={store.frequency}
                    />
                </div>

                {/* Duration */}
                <div className="col-span-3">
                    <TextFormField
                        id="input-duration"
                        label={store.t("fields.duration.label")}
                        placeholder={store.t("fields.duration.placeholder")}
                        field={store.duration}
                        inputFormatters={[digitsOnlyFormatter()]}
                    />
                </div>

                {/* Duration Unit */}
                <div className="col-span-3">
                    <SelectFormField<MedicineDurationUnitOption | null>
                        id="input-duration-unit"
                        label={store.t("fields.durationUnit.label")}
                        placeholder={store.t("fields.durationUnit.placeholder")}
                        field={store.durationUnit}
                        options={getMedicineDurationUnitOptions()}
                        optionValue={(opt) => opt != null ? opt.value : null}
                        optionLabel={(opt) => opt != null ? opt.label : null}
                    />
                </div>

                {/* Instructions */}
                <div className="col-span-12">
                    <TextareaFormField
                        id="input-instructions"
                        label={store.t("fields.instructions.label")}
                        placeholder={store.t("fields.instructions.placeholder")}
                        field={store.instructions}
                        rows={2}
                        inputFormatters={[sentenceTextFormatter()]}
                    />
                </div>
            </div>
        </ActionDialogBody>
    );
}
//#endregion

/**
 * Anchors the primary terminal actions for the prescription drafting lifecycle.
 * Manages the transition out of the modal through either saving or cancellation.
 */
function Footer() {
    const store = usePrescriptionUpsertStore();
    return (
        <ActionDialogFooter>
            <div className="flex justify-end gap-2">
                <Button
                    variant="outline"
                    onClick={() => store.onClose()}
                >
                    {store.t("actions.cancel", { ns: baseNamespace })}
                </Button>
                <Button
                    onClick={() => store.savePrescription()}
                >
                    {store.t("upsertCurrentMedications.actionSave")}
                </Button>
            </div>
        </ActionDialogFooter>
    );
}
//#endregion
