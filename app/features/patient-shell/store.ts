import { makeObservable } from "mobx";

export class PatientStore {

    constructor() {
        makeObservable(this, {});
    }

}