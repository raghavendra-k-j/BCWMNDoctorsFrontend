import { makeAutoObservable } from "mobx";

export class PatientRootStore {

    constructor() {
        makeAutoObservable(this);
    }

    mount() {
        // Initialize store
    }

    unmount() {
        // Cleanup store
    }

}
