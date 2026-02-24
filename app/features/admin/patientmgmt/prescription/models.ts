import { action, makeObservable, observable } from "mobx";

/*
* Data Model to hold the editable prescription data
* Used by temporarily holding the data before save and editing
* Code Review: COMPLETED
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
            medicineName: observable,
            dose: observable,
            frequency: observable,
            duration: observable,
            durationUnit: observable,
            intakeTime: observable,
            instructions: observable,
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
}


//#region MedicineIntakeTiming
//Code Review: COMPLETED
export const MedicineIntakeTimingOptions = [
    { value: "before_meal", label: "Before Meal" },
    { value: "after_meal", label: "After Meal" },
    { value: "with_meal", label: "With Meal" },
    { value: "empty_stomach", label: "Empty Stomach" },
    { value: "anytime", label: "Anytime" },
];

export type MedicineIntakeTimingOption = typeof MedicineIntakeTimingOptions[number];
//#endregion

//#region MedicineDurationUnit
//Code Review: COMPLETED
export const MedicineDurationUnitOptions = [
    { value: "day", label: "Days" },
    { value: "week", label: "Weeks" },
    { value: "month", label: "Months" },
    { value: "year", label: "Years" },
];
export type MedicineDurationUnitOption = typeof MedicineDurationUnitOptions[number];

//#endregion