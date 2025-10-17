import { action, makeObservable, observable } from "mobx";
import { CurrentView } from "./models/current-view";
import type { Step } from "./models/step";
import type { SelectedSlot } from "./models/selected-slot";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";

export class AdminNewAppointmentStore {

    currentView: CurrentView = CurrentView.SLOT_SELECTION;
    selectedSlot: SelectedSlot | null = null;
    selectedPatient: PatientLookupItem | null = null;
    appointmentDate: Date = new Date();

    steps: Step[] = [
        { id: CurrentView.SLOT_SELECTION, label: "Select Slot" },
        { id: CurrentView.VISIT_DETAILS, label: "Visit Details" },
        { id: CurrentView.REVIEW, label: "Review" },
        { id: CurrentView.CONFIRMATION, label: "Confirmation" },
    ];

    constructor() {
        makeObservable(this, {
            currentView: observable,
            selectedSlot: observable.ref,
            selectedPatient: observable.ref,
            appointmentDate: observable,
            changeView: action,
            setSelectedSlot: action,
            setSelectedPatient: action,
            setAppointmentDate: action,
        });
    }

    changeView(view: CurrentView) {
        this.currentView = view;
    }

    setSelectedSlot(slot: SelectedSlot | null) {
        this.selectedSlot = slot;
    }

    setSelectedPatient(patient: PatientLookupItem | null) {
        this.selectedPatient = patient;
    }

    setAppointmentDate(date: Date) {
        this.appointmentDate = date;
    }

    getCurrentStepIndex(): number {
        return this.steps.findIndex(step => step.id === this.currentView);
    }

    isStepCompleted(stepIndex: number): boolean {
        return stepIndex < this.getCurrentStepIndex();
    }

    isStepCurrent(stepIndex: number): boolean {
        return stepIndex === this.getCurrentStepIndex();
    }

    isStepUpcoming(stepIndex: number): boolean {
        return stepIndex > this.getCurrentStepIndex();
    }

}
