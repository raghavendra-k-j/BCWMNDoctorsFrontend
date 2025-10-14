import { makeObservable } from "mobx";

export class UserAvailabilityStore {
    constructor() {
        makeObservable(this, {
            // Add observable properties here
        });
    }
}