import { action, computed, makeObservable, observable } from "mobx";
import { CreateAppointmentView } from "../models/create-appointment-view";
import type { CreateAppointmentStep } from "../models/create-appointment-step";
import type { SelectedSlot } from "../models/selected-slot";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { SlotSelectStore } from "../slot-select/store";
import { ConsultationStore } from "../consulation/store";
import { ReviewStore } from "../review/store";
import { PaymentStore } from "../payment/store";

export class CreateAppointmentStore {

    currentView: CreateAppointmentView = CreateAppointmentView.SLOT_AND_PATIENT;

    // Sub-stores
    slotSelectionStore: SlotSelectStore;
    consultationDetailsStore: ConsultationStore;
    confirmationStore: ReviewStore;
    paymentStore: PaymentStore;

    // Placeholder computed properties - implement when sub-stores are added
    get selectedSlot(): SelectedSlot | null {
        return this.slotSelectionStore?.selectedSlot || null;
    }

    get selectedPatient(): PatientLookupItem | null {
        return this.slotSelectionStore?.selectedPatient || null;
    }

    get appointmentDate(): Date {
        return this.slotSelectionStore?.appointmentDate || new Date();
    }

    steps: CreateAppointmentStep[] = [
        { id: CreateAppointmentView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CreateAppointmentView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CreateAppointmentView.REVIEW_AND_CONFIRM, label: "Review" },
        { id: CreateAppointmentView.PAYMENT, label: "Payment" },
    ];

    constructor() {
        // Initialize sub-stores
        this.slotSelectionStore = new SlotSelectStore({ parentStore: this });
        this.consultationDetailsStore = new ConsultationStore({ parentStore: this });
        this.confirmationStore = new ReviewStore({ parentStore: this });
        this.paymentStore = new PaymentStore({ parentStore: this });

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