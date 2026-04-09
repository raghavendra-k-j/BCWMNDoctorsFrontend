import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import type { PrescriptionUpsertPolicy } from "@/domain/prescriptions/models/prescription-upsert";
import { getPrescriptionUpsertPolicy } from "@/domain/prescriptions/services/prescription-service";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { PrescriptionMetaDataStore } from "../metadata-context";
import type { PrescriptionEditable } from "../models";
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
    frequency!: FieldState<string>;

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
        this.frequency = this.form.field<string>("frequency", "", {
            validator: composeRules<string>([
                max(this.upsertPolicy.frequencyMaxLength, "Frequency must be at most {{max}} characters"),
            ]),
        });
        this.form.captureInitialState();
    }


    populateForm(prescription: PrescriptionEditable): void {
        this.medicineName.set(prescription.medicineName);
        this.dose.set(prescription.dose);
        this.frequency.set(prescription.frequency);
        this.form.captureInitialState();
    }

    resetForm(): void {
        this.medicineName.reset("");
        this.dose.reset("");
        this.frequency.reset("");
        this.form.captureInitialState();
    }

    /**
     * Populates form fields from a single transcribed prescription.
     */
    populateFormFromTranscription(prescription: PrescriptionTrascriptionItem): void {
        if (prescription.medicineName) this.medicineName.set(prescription.medicineName);
        if (prescription.dose) this.dose.set(prescription.dose);
        if (prescription.frequency) this.frequency.set(prescription.frequency);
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
            this.frequency.value.trim() === "";

        return textFieldsEmpty;
    }

    /**
     * Extracts the current form values into a PrescriptionEditable object.
     */
    extractFormData(target: PrescriptionEditable): void {
        target.setMedicineName(this.medicineName.value.trim());
        target.setDose(this.dose.value.trim());
        target.setFrequency(this.frequency.value.trim());
    }
}
//#endregion
