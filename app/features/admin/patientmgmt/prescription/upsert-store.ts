import { required } from "@/core/validation/common";
import { max, min } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import { DataState } from "@/ui/utils/data-state";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { PrescriptionDataStore } from "./data-provider";
import { PrescriptionEditable } from "./models";

//#region Context and Hooks
export const PrescriptionUpsertContext = createContext<PrescriptionUpsertStore | null>(null);
export function usePrescriptionUpsertStore() {
    const context = useContext(PrescriptionUpsertContext);
    if (!context) {
        throw new Error("usePrescriptionUpsertStore must be used within a PrescriptionUpsertContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
export class PrescriptionUpsertStore {
    readonly parentStore: PrescriptionDataStore;
    readonly form = new FieldsController();

    // Form fields
    medName!: FieldState<string>;
    dose!: FieldState<string>;
    medIntakeTiming!: FieldState<string>;
    frequency!: FieldState<string>;
    duration!: FieldState<string>;
    instructions!: FieldState<string>;

    // Observable properties
    saveState: DataState<void> = DataState.init();
    mode: "create" | "edit" = "create";

    constructor(parentStore: PrescriptionDataStore) {
        this.parentStore = parentStore;
        this.initFields();

        makeObservable(this, {
            saveState: observable.ref,
            mode: observable,
        });
    }

    private initFields(): void {
        // Medicine Name - Required, 2-200 chars
        this.medName = this.form.field<string>("medName", "", {
            validator: composeRules<string>([
                required("Medicine name is required"),
                min(2, "Medicine name must be at least {{min}} characters"),
                max(200, "Medicine name must be at most {{max}} characters"),
            ]),
        });

        // Dose - Optional, max 100 chars
        this.dose = this.form.field<string>("dose", "", {
            validator: composeRules<string>([
                max(100, "Dose must be at most {{max}} characters"),
            ]),
        });

        // Medicine Intake Timing - Optional, max 50 chars
        this.medIntakeTiming = this.form.field<string>("medIntakeTiming", "", {
            validator: composeRules<string>([
                max(50, "Timing must be at most {{max}} characters"),
            ]),
        });

        // Frequency - Optional, max 100 chars
        this.frequency = this.form.field<string>("frequency", "", {
            validator: composeRules<string>([
                max(100, "Frequency must be at most {{max}} characters"),
            ]),
        });

        // Duration - Optional, max 100 chars
        this.duration = this.form.field<string>("duration", "", {
            validator: composeRules<string>([
                max(100, "Duration must be at most {{max}} characters"),
            ]),
        });

        // Instructions - Optional, max 500 chars
        this.instructions = this.form.field<string>("instructions", "", {
            validator: composeRules<string>([
                max(500, "Instructions must be at most {{max}} characters"),
            ]),
        });
    }

    async mount() {
        const editing = this.parentStore.editingPrescription;
        if (editing) {
            this.mode = "edit";
            this.populateForm(editing);
        } else {
            this.mode = "create";
            this.resetForm();
        }
    }

    unmount() {
        // Cleanup if needed
    }

    populateForm(prescription: PrescriptionEditable): void {
        runInAction(() => {
            this.medName.set(prescription.medName);
            this.dose.set(prescription.dose);
            this.medIntakeTiming.set(prescription.medIntakeTiming);
            this.frequency.set(prescription.frequency);
            this.duration.set(prescription.duration);
            this.instructions.set(prescription.instructions);
        });
    }

    resetForm(): void {
        runInAction(() => {
            this.medName.set("");
            this.dose.set("");
            this.medIntakeTiming.set("");
            this.frequency.set("");
            this.duration.set("");
            this.instructions.set("");
        });
    }

    async savePrescription(): Promise<boolean> {
        // Validate form
        if (!this.form.validateForm()) {
            return false;
        }

        runInAction(() => {
            this.saveState = DataState.loading();
        });

        try {
            const editing = this.parentStore.editingPrescription;

            runInAction(() => {
                if (this.mode === "edit" && editing) {
                    // Update existing editable in-place via setters
                    editing.setMedName(this.medName.value.trim());
                    editing.setDose(this.dose.value.trim());
                    editing.setMedIntakeTiming(this.medIntakeTiming.value.trim());
                    editing.setFrequency(this.frequency.value.trim());
                    editing.setDuration(this.duration.value.trim());
                    editing.setInstructions(this.instructions.value.trim());
                } else {
                    // Create a new PrescriptionEditable and push to list
                    const newItem = new PrescriptionEditable();
                    newItem.prescriptionId = Date.now().toString();
                    newItem.setMedName(this.medName.value.trim());
                    newItem.setDose(this.dose.value.trim());
                    newItem.setMedIntakeTiming(this.medIntakeTiming.value.trim());
                    newItem.setFrequency(this.frequency.value.trim());
                    newItem.setDuration(this.duration.value.trim());
                    newItem.setInstructions(this.instructions.value.trim());
                    this.parentStore.editableList.push(newItem);
                }
                this.saveState = DataState.data(undefined);
            });
            return true;
        } catch (error) {
            runInAction(() => {
                this.saveState = DataState.error(error as any);
            });
            return false;
        }
    }
}
//#endregion
