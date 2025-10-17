import { action, makeObservable, observable } from "mobx";

export enum SpecializationType {
    GYNAECOLOGY_AND_OBSTETRICS = "GYNAECOLOGY_AND_OBSTETRICS",
}

export enum VisitType {
    GYNAE = "GYNAE",
    OBSTETRIC = "OBSTETRIC",
}

export class VisitDetailsStore {
    specialization: SpecializationType | null = null;
    visitType: VisitType | null = null;
    reasonForVisit: string = "";
    symptoms: string = "";

    constructor() {
        makeObservable(this, {
            specialization: observable,
            visitType: observable,
            reasonForVisit: observable,
            symptoms: observable,
            setSpecialization: action,
            setVisitType: action,
            setReasonForVisit: action,
            setSymptoms: action,
            reset: action,
        });
    }

    setSpecialization(specialization: SpecializationType) {
        this.specialization = specialization;
    }

    setVisitType(visitType: VisitType) {
        this.visitType = visitType;
    }

    setReasonForVisit(reason: string) {
        this.reasonForVisit = reason;
    }

    setSymptoms(symptoms: string) {
        this.symptoms = symptoms;
    }

    reset() {
        this.specialization = null;
        this.visitType = null;
        this.reasonForVisit = "";
        this.symptoms = "";
    }

    isValid(): boolean {
        return (
            this.specialization !== null &&
            this.visitType !== null &&
            this.reasonForVisit.trim() !== "" &&
            this.symptoms.trim() !== ""
        );
    }
}
