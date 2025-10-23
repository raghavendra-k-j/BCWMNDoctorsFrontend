import { action, makeObservable, observable } from "mobx";
import type { CreateAppointmentStore } from "../create/store";

export class ConsultationStore {

    parentStore: CreateAppointmentStore;
    consultationType: string | null = null;
    reason: string = '';
    symptoms: string = '';

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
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