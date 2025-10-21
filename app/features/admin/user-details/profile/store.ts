import { makeObservable } from "mobx";

export class ProfileStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}