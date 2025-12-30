import { makeObservable } from "mobx";

export class PersonalHistoryStore {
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
