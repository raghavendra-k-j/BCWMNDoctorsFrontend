import { custom, required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import type { MedicineDurationUnitOption } from "@/domain/prescriptions/models/medicine-duration-unit";
import type { PrescriptionUpsertPolicy } from "@/domain/prescriptions/models/prescription-upsert";
import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions, getPrescriptionUpsertPolicy } from "@/domain/prescriptions/services/prescription-service";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { PrescriptionMetaDataStore } from "../metadata-context";
import type { MedicineIntakeTiming, PrescriptionEditable } from "../models";
import type { PrescriptionTrascriptionItem } from "./transcription-util";

//#region Store
// Code Review: COMPLETED
export class PrescriptionUpsertFormStore {

    readonly metaDataStore: PrescriptionMetaDataStore;
    readonly form = new FieldsController();
    readonly upsertPolicy: PrescriptionUpsertPolicy;

    // Form fields
    medicineName!: FieldState<string>;
    dose!: FieldState<string>;
    medicineIntakeTime!: FieldState<MedicineIntakeTiming | null>;
    frequency!: FieldState<string>;
    duration!: FieldState<string>;
    durationUnit!: FieldState<MedicineDurationUnitOption | null>;
    instructions!: FieldState<string>;

    constructor(metaDataStore: PrescriptionMetaDataStore) {
        this.metaDataStore = metaDataStore;
        this.upsertPolicy = getPrescriptionUpsertPolicy();
        this.initFields();
    }

    get t() {
        return this.metaDataStore.t;
    }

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
        this.medicineIntakeTime = this.form.field<MedicineIntakeTiming | null>("medicineIntakeTime", null);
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
        this.durationUnit = this.form.field<MedicineDurationUnitOption | null>("durationUnit", null, {
            validator: composeRules<MedicineDurationUnitOption | null>([
                custom((value) => {
                    const hasDuration = (this.duration?.value?.trim()?.length ?? 0) > 0;
                    if (hasDuration && !value) return false;
                    return true;
                }, "Duration unit is required when duration is provided")
            ])
        });
        this.instructions = this.form.field<string>("instructions", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.instructionsMaxLength, "Instructions must be at most {{max}} characters"),
            ]),
        });
        this.form.captureInitialState();
    }


    populateForm(prescription: PrescriptionEditable): void {
        this.medicineName.set(prescription.medicineName);
        this.dose.set(prescription.dose);
        this.medicineIntakeTime.set(prescription.intakeTime);
        this.frequency.set(prescription.frequency);
        this.duration.set(prescription.duration);
        this.durationUnit.set(prescription.durationUnit);
        this.instructions.set(prescription.instructions);
        this.form.captureInitialState();
    }

    resetForm(): void {
        this.medicineName.reset("");
        this.dose.reset("");
        this.medicineIntakeTime.reset(null);
        this.frequency.reset("");
        this.duration.reset("");
        this.durationUnit.reset(getMedicineDurationUnitOptions()[0]);
        this.instructions.reset("");
        this.form.captureInitialState();
    }

    /**
     * Populates form fields from a single transcribed prescription.
     */
    populateFormFromTranscription(prescription: PrescriptionTrascriptionItem): void {
        if (prescription.medicineName) this.medicineName.set(prescription.medicineName);
        if (prescription.dose) this.dose.set(prescription.dose);
        if (prescription.frequency) this.frequency.set(prescription.frequency);
        if (prescription.duration && prescription.duration.unit && prescription.duration.value) {
            const durationUnit = getMedicineDurationUnitOptions().find((opt) => opt.value === prescription.duration?.unit) ?? null;
            this.duration.set(prescription.duration.value);
            this.durationUnit.set(durationUnit);
        }
        if (prescription.medicineTiming) this.medicineIntakeTime.set(getMedicineIntakeTimingOptions().find((opt) => opt.value === prescription.medicineTiming) ?? null);
        if (prescription.instructions) this.instructions.set(prescription.instructions);
    }

    /**
     * Validates the form and returns whether it's valid.
     */
    validateForm(): boolean {
        return this.form.validateForm();
    }

    /**
     * Checks if the form is empty (no user input).
     * Used to determine if we should skip form validation when committing queue items.
     */
    isFormEmpty(): boolean {
        const textFieldsEmpty =
            this.medicineName.value.trim() === "" &&
            this.dose.value.trim() === "" &&
            this.frequency.value.trim() === "" &&
            this.duration.value.trim() === "" &&
            this.instructions.value.trim() === "";

        const selectFieldsAtDefault =
            this.medicineIntakeTime.value === null;

        return textFieldsEmpty && selectFieldsAtDefault;
    }

    /**
     * Extracts the current form values into a PrescriptionEditable object.
     */
    extractFormData(target: PrescriptionEditable): void {
        target.setMedicineName(this.medicineName.value.trim());
        target.setDose(this.dose.value.trim());
        target.setIntakeTime(this.medicineIntakeTime.value);
        target.setFrequency(this.frequency.value.trim());

        // Duration and duration unit must be saved or cleared together
        const durationValue = this.duration.value.trim();
        const durationUnitValue = this.durationUnit.value;
        if (durationValue && durationUnitValue) {
            target.setDuration(durationValue);
            target.setDurationUnit(durationUnitValue);
        } else {
            target.setDuration("");
            target.setDurationUnit(null);
        }
        target.setInstructions(this.instructions.value.trim());
    }
}
//#endregion
