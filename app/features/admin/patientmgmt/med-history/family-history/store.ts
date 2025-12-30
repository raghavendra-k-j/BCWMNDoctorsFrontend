import { makeObservable } from "mobx";

export class FamilyHistoryStore {
    constructor() {
        makeObservable(this, {});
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
