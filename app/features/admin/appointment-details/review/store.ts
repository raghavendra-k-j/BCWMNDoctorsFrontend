import { action, makeObservable, observable } from "mobx";
import type { CreateAppointmentStore } from "../create/store";

export class ReviewStore {

    parentStore: CreateAppointmentStore;
    context: string = ''; // Example context property

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            context: observable,
            setContext: action,
        });
    }

    setContext(context: string) {
        this.context = context;
    }

}