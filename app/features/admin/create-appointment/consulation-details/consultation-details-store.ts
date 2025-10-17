import { action, makeObservable, observable } from "mobx";
import type { AdminNewAppointmentStore } from "../store";

export class ConsultationDetailsStore {

    parentStore: AdminNewAppointmentStore;
    consultationType: string | null = null;
    reason: string = '';
    symptoms: string = '';

    constructor({ parentStore }: { parentStore: AdminNewAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            consultationType: observable,
            reason: observable,
            symptoms: observable,
            setConsultationType: action,
            setReason: action,
            setSymptoms: action,
        });
    }

    setConsultationType(type: string | null) {
        this.consultationType = type;
    }

    setReason(reason: string) {
        this.reason = reason;
    }

    setSymptoms(symptoms: string) {
        this.symptoms = symptoms;
    }

}