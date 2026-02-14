import { action, makeObservable, observable } from "mobx";

export class PrescriptionEditable {
    prescriptionId!: string;
    medName!: string;
    dose!: string;
    frequency!: string;
    duration!: string;
    durationUnit!: string;
    medIntakeTiming!: string;
    instructions!: string;

    constructor() {
        makeObservable(this, {
            medName: observable,
            dose: observable,
            frequency: observable,
            duration: observable,
            durationUnit: observable,
            medIntakeTiming: observable,
            instructions: observable,
            setMedName: action,
            setDose: action,
            setFrequency: action,
            setDuration: action,
            setDurationUnit: action,
            setMedIntakeTiming: action,
            setInstructions: action,
        });
    }

    setMedName(value: string) {
        this.medName = value;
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

    setMedIntakeTiming(value: string) {
        this.medIntakeTiming = value;
    }

    setInstructions(value: string) {
        this.instructions = value;
    }
}