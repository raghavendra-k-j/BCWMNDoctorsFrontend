import { action, computed, makeObservable, observable } from "mobx";
import { CreateAppointmentView } from "../models/create-appointment-view";
import type { CreateAppointmentStep } from "../models/create-appointment-step";
import type { SelectedSlot } from "../models/selected-slot";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";

export class CreateAppointmentStore {

    currentView: CreateAppointmentView = CreateAppointmentView.SLOT_AND_PATIENT;

    // Sub-stores would be added here as needed
    // slotSelectionStore: SlotSelectionStore;
    // consultationDetailsStore: ConsultationDetailsStore;
    // confirmationStore: ConfirmationStore;
    // paymentStore: PaymentStore;

    // Placeholder computed properties - implement when sub-stores are added
    get selectedSlot(): SelectedSlot | null {
        return null; // this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): PatientLookupItem | null {
        return null; // this.slotSelectionStore.selectedPatient;
    }

    get appointmentDate(): Date {
        return new Date(); // this.slotSelectionStore.appointmentDate;
    }

    steps: CreateAppointmentStep[] = [
        { id: CreateAppointmentView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CreateAppointmentView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CreateAppointmentView.REVIEW_AND_CONFIRM, label: "Review" },
        { id: CreateAppointmentView.PAYMENT, label: "Payment" },
    ];

    constructor() {
        // Initialize sub-stores here when implemented
        // this.slotSelectionStore = new SlotSelectionStore({ parentStore: this });
        // this.consultationDetailsStore = new ConsultationDetailsStore({ parentStore: this });
        // this.confirmationStore = new ConfirmationStore({ parentStore: this });
        // this.paymentStore = new PaymentStore({ parentStore: this });

        makeObservable(this, {
            currentView: observable.ref,
            selectedSlot: computed,
            selectedPatient: computed,
            appointmentDate: computed,
            changeView: action,
        });
    }

    changeView(view: CreateAppointmentView) {
        this.currentView = view;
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