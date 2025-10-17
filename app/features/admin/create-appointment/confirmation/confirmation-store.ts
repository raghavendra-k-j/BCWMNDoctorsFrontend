import { action, makeObservable, observable } from "mobx";
import type { AdminNewAppointmentStore } from "../store";

export class ConfirmationStore {

    parentStore: AdminNewAppointmentStore;
    context: string = ''; // Example context property

    constructor({ parentStore }: { parentStore: AdminNewAppointmentStore }) {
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