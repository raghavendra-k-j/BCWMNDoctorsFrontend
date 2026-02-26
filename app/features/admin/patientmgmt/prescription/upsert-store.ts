import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import type { PrescriptionUpsertPolicy } from "@/domain/prescriptions/models/prescription-upsert";
import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions, getPrescriptionUpsertPolicy } from "@/domain/prescriptions/services/prescription-service";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { errorToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable } from "mobx";
import { createContext, useContext } from "react";
import { PrescriptionEditable } from "./models";
import { PrescriptionTranscriptionSchema } from "./utils";

//#region Context and Hooks
//Code Review: COMPLETED
export const PrescriptionUpsertContext = createContext<PrescriptionUpsertStore | null>(null);

/**
 * Accesses the localized store driving the prescription data entry dialog.
 * Requires consumption strictly within the corresponding provider hierarchy.
 */
export function usePrescriptionUpsertStore() {
    const context = useContext(PrescriptionUpsertContext);
    if (!context) {
        throw new Error("usePrescriptionUpsertStore must be used within a PrescriptionUpsertContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
/**
 * Encapsulates the volatile form state required during prescription creation or editing.
 * Orchestrates validation rules, transcription parsing, and save delegation.
 */
export class PrescriptionUpsertStore {

    readonly t: TFunction;
    readonly form = new FieldsController();

    readonly upsertPolicy: PrescriptionUpsertPolicy;
    readonly onClose: () => void;
    readonly onSave: (editData: PrescriptionEditable, isEdit: boolean) => void;

    // Form fields
    existingPrescription: PrescriptionEditable | null = null;
    medicineName!: FieldState<string>;
    dose!: FieldState<string>;
    medicineIntakeTime!: FieldState<ReturnType<typeof getMedicineIntakeTimingOptions>[number] | null>;
    frequency!: FieldState<string>;
    duration!: FieldState<string>;
    durationUnit!: FieldState<ReturnType<typeof getMedicineDurationUnitOptions>[number] | null>;
    instructions!: FieldState<string>;

    // Observable properties
    mode: "create" | "edit" = "create";

    /**
     * Bootstraps the form controller with provided context and UI dependencies.
     * Establishes reactive field bounds and internal policy constraints upfront.
     */
    constructor({
        existingPrescription,
        t,
        onSave,
        onClose
    }: {
        existingPrescription: PrescriptionEditable | null,
        t: TFunction,
        onSave: (editData: PrescriptionEditable, isEdit: boolean) => void,
        onClose: () => void
    }) {
        this.existingPrescription = existingPrescription;
        this.t = t;
        this.upsertPolicy = getPrescriptionUpsertPolicy();
        this.onSave = onSave;
        this.onClose = onClose;
        this.initFields();
        makeObservable(this, {
            mode: observable,
        });
    }

    /**
     * Constructs the granular validation schema per individual interactive field.
     * Enforces domain policy limits to preempt erroneous persistence attempts.
     */
    private initFields(): void {
        this.medicineName = this.form.field<string>("medicineName", "", {
            validator: composeRules<string>([
                required("Medicine name is required"),
                min(this.upsertPolicy.medicineNameMinLength, "Medicine name must be at least {{min}} characters"),
                max(this.upsertPolicy.medicineNameMaxLength, "Medicine name must be at most {{max}} characters"),
            ]),
        });
        this.dose = this.form.field<string>("dose", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.doseMaxLength, "Dose must be at most {{max}} characters"),
            ]),
        });
        this.medicineIntakeTime = this.form.field<ReturnType<typeof getMedicineIntakeTimingOptions>[number] | null>("medicineIntakeTime", null);
        this.frequency = this.form.field<string>("frequency", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.frequencyMaxLength, "Frequency must be at most {{max}} characters"),
            ]),
        });
        this.duration = this.form.field<string>("duration", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.durationMaxLength, "Duration must be at most {{max}} characters"),
            ]),
        });
        this.durationUnit = this.form.field<ReturnType<typeof getMedicineDurationUnitOptions>[number] | null>("durationUnit", null);
        this.instructions = this.form.field<string>("instructions", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.instructionsMaxLength, "Instructions must be at most {{max}} characters"),
            ]),
        });
        this.form.captureInitialState();
    }

    /**
     * Resolves the operational mode upon component mounting based on injected data.
     * Branches UI flow into either blank creation or pre-populated editing.
     */
    async mount() {
        const editing = this.existingPrescription !== null;
        if (editing) {
            this.mode = "edit";
            this.populateForm(this.existingPrescription!);
        } else {
            this.mode = "create";
            this.resetForm();
        }
    }

    /**
     * Hydrates the form controllers with data sourced from an existing record.
     * Maps underlying data structures back into required interactive select options.
     */
    populateForm(prescription: PrescriptionEditable): void {
        this.medicineName.set(prescription.medicineName);
        this.dose.set(prescription.dose);
        const intakeTime = getMedicineIntakeTimingOptions().find((opt) => opt.value === prescription.intakeTime) ?? null;
        this.medicineIntakeTime.set(intakeTime);
        this.frequency.set(prescription.frequency);
        this.duration.set(prescription.duration);
        const durationUnit = getMedicineDurationUnitOptions().find((opt) => opt.value === prescription.durationUnit) ?? null;
        this.durationUnit.set(durationUnit);
        this.instructions.set(prescription.instructions);
    }

    /**
     * Flushes all active user inputs to return the form to a pristine state.
     * Prepares the component for a fresh sequential data entry flow.
     */
    resetForm(): void {
        this.medicineName.reset("");
        this.dose.reset("");
        this.medicineIntakeTime.reset(null);
        this.frequency.reset("");
        this.duration.reset("");
        this.durationUnit.reset(getMedicineDurationUnitOptions()[0]);
        this.instructions.reset("");
    }



    /**
     * Packages the validated form contents into a persistable domain instance.
     * Emits the finalized payload via the configured callback for global handling.
     */
    async savePrescription(): Promise<void> {
        if (!this.form.validateForm()) return;
        try {
            const editing = this.existingPrescription;
            const isEditMode = this.mode === "edit" && editing;
            const itemToSave = isEditMode ? editing : new PrescriptionEditable();
            if (!isEditMode) {
                itemToSave.prescriptionId = null;
            }
            itemToSave.setMedicineName(this.medicineName.value.trim());
            itemToSave.setDose(this.dose.value.trim());
            itemToSave.setIntakeTime(this.medicineIntakeTime.value?.value ?? "");
            itemToSave.setFrequency(this.frequency.value.trim());

            // Duration and duration unit must be saved or cleared together
            const durationValue = this.duration.value.trim();
            const durationUnitValue = this.durationUnit.value?.value ?? "";
            if (durationValue && durationUnitValue) {
                itemToSave.setDuration(durationValue);
                itemToSave.setDurationUnit(durationUnitValue);
            } else {
                itemToSave.setDuration("");
                itemToSave.setDurationUnit("");
            }

            itemToSave.setInstructions(this.instructions.value.trim());
            this.onSave(itemToSave, this.mode === "edit");
        }
        catch (error) {
            logger.error("Save Prescription", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
    }

    /**
     * Extracts structured JSON from voice logic and routes to valid form fields.
     * Discards malformed audio transcription structures gracefully with user alerts.
     */
    applyPrescriptionTranscription(transcriptionResult: TranscribeResult) {
        try {
            const data = PrescriptionTranscriptionSchema.parse(transcriptionResult.data);
            if (data.medicineName) this.medicineName.set(data.medicineName);
            if (data.dose) this.dose.set(data.dose);
            if (data.frequency) this.frequency.set(data.frequency);
            if (data.duration && data.duration.unit && data.duration.value) {
                const durationUnit = getMedicineDurationUnitOptions().find((opt) => opt.value === data.duration?.unit) ?? null;
                this.duration.set(data.duration.value);
                this.durationUnit.set(durationUnit);
            }
            if (data.medicineTiming) this.medicineIntakeTime.set(getMedicineIntakeTimingOptions().find((opt) => opt.value === data.medicineTiming) ?? null);
            if (data.instructions) this.instructions.set(data.instructions);
        }
        catch (e) {
            logger.error("Apply Prescription Transcription", e);
            showApplyTranscriptionError(e);
        }
    }
}
//#endregion
