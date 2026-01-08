import { makeAutoObservable } from "mobx";
import { PrescriptionStore } from "../../gynac/presciption/prescription-store";

export class CurrentMedicationsStore {
    prescriptionStore = new PrescriptionStore();

    constructor() {
        makeAutoObservable(this, {});
    }

    //#region Lifecycle
    mount() {
        // Initialize data loading here
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion
}

