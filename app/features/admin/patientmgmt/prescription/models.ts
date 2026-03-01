import type { MedicineIntakeTiming } from "@/domain/prescriptions/models/medicine-intake-timing";
import { action, makeObservable, observable } from "mobx";
import type { MedicineDurationUnitOptions as MedicineDurationUnit } from "./models";
export type { MedicineDurationUnitOption as MedicineDurationUnitOptions } from "@/domain/prescriptions/models/medicine-duration-unit";
export type { MedicineIntakeTiming } from "@/domain/prescriptions/models/medicine-intake-timing";

/**
 * Data model to hold the editable prescription
 * Code Review: COMPLETED
 */
export class PrescriptionEditable {
    tempId: string = crypto.randomUUID();
    prescriptionId: string | null = null;
    medicineName: string = "";
    dose: string = "";
    frequency: string = "";
    duration: string = "";
    durationUnit: MedicineDurationUnit | null = null;
    intakeTime: MedicineIntakeTiming | null = null;
    instructions: string = "";

    constructor() {
        makeObservable(this, {
            // Observables
            medicineName: observable,
            dose: observable,
            frequency: observable,
            duration: observable,
            durationUnit: observable,
            intakeTime: observable,
            instructions: observable,

            // Actions
            setMedicineName: action,
            setDose: action,
            setFrequency: action,
            setDuration: action,
            setDurationUnit: action,
            setIntakeTime: action,
            setInstructions: action,
        });
    }


    setMedicineName(value: string) {
        this.medicineName = value;
    }


    setDose(value: string) {
        this.dose = value;
    }

    setFrequency(value: string) {
        this.frequency = value;
    }

    setDuration(value: string) {
        this.duration = value;
    }

    setDurationUnit(value: MedicineDurationUnit | null) {
        this.durationUnit = value;
    }

    setIntakeTime(value: MedicineIntakeTiming | null) {
        this.intakeTime = value;
    }


    setInstructions(value: string) {
        this.instructions = value;
    }

    reset() {
        this.medicineName = "";
        this.dose = "";
        this.frequency = "";
        this.duration = "";
        this.durationUnit = null;
        this.intakeTime = null;
        this.instructions = "";
    }
}