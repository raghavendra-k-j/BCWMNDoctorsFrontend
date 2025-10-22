import { makeObservable, observable } from "mobx";

export class UserDetailsProfileStore {

    isEditMode: boolean = false;

    constructor() {
        makeObservable(this, {
            isEditMode: observable,
        });
    }

    enterEditMode() {
        this.isEditMode = true;
    }

    exitEditMode() {
        this.isEditMode = false;
    }
}