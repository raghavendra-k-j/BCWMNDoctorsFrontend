import { action, makeObservable, observable } from "mobx";
import { CurrentView } from "./models/current-view";
import type { Step } from "./models/step";
import type { SelectedSlot } from "./models/selected-slot";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { SlotSelectionStore } from "./slot-selection/slot-selection-store";

export class AdminNewAppointmentStore {

    currentView: CurrentView = CurrentView.SLOT_AND_PATIENT;
    selectedSlot: SelectedSlot | null = null;
    selectedPatient: PatientLookupItem | null = null;
    appointmentDate: Date = new Date();

    slotSelectionStore: SlotSelectionStore;


    steps: Step[] = [
        { id: CurrentView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CurrentView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CurrentView.REVIEW_AND_CONFIRM, label: "Review and Confirm" },
    ];

    constructor() {
        this.slotSelectionStore = new SlotSelectionStore({ parentStore: this });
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
