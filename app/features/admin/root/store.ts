import { makeAutoObservable } from "mobx";

export class AdminRootStore {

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
