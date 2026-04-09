import { action, makeObservable, observable } from "mobx";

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

    constructor() {
        makeObservable(this, {
            // Observables
            medicineName: observable,
            dose: observable,
            frequency: observable,

            // Actions
            setMedicineName: action,
            setDose: action,
            setFrequency: action,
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

    reset() {
        this.medicineName = "";
        this.dose = "";
        this.frequency = "";
    }
}