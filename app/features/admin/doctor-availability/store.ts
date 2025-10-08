import { makeObservable } from "mobx";

export class DoctorAvailabilityStore {
    constructor() {
        makeObservable(this, {});
    }
}