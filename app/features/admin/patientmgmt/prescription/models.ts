import { action, makeObservable, observable } from "mobx";
export type { MedicineDurationUnitOptions } from "@/domain/prescriptions/models/medicine-duration-unit";
export type { MedicineIntakeTiming } from "@/domain/prescriptions/models/medicine-intake-timing";

/**
 * Isolates local mutations of prescription data during interactive editing sessions.
 * Decouples draft state from the central persistence flow until validation succeeds.
 */
export class PrescriptionEditable {
    prescriptionId: string | null = null;
    medicineName: string = "";
    dose: string = "";
    frequency: string = "";
    duration: string = "";
    durationUnit: string = "";
    intakeTime: string = "";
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

    setDurationUnit(value: string) {
        this.durationUnit = value;
    }

    setIntakeTime(value: string) {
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
        this.durationUnit = "";
        this.intakeTime = "";
        this.instructions = "";
    }
}