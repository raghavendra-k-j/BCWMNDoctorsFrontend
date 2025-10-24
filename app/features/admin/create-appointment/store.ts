import { action, computed, makeObservable, observable } from "mobx";
import { CurrentView } from "./models/current-view";
import type { Step } from "./models/step";
import type { SelectedSlot } from "./models/selected-slot";
import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { SlotSelectionStore } from "./slot-selection/slot-selection-store";
import { ConsultationDetailsStore } from "./consulation-details/consultation-details-store";
import { ConfirmationStore } from "./confirmation/confirmation-store";
import { PaymentStore } from "./payment/payment-store";

export class AdminNewAppointmentStore {

    currentView: CurrentView = CurrentView.SLOT_AND_PATIENT;

    slotSelectionStore: SlotSelectionStore;
    consultationDetailsStore: ConsultationDetailsStore;
    confirmationStore: ConfirmationStore;
    paymentStore: PaymentStore;

    get selectedSlot(): SelectedSlot | null {
        return this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): PatientLookupItem | null {
        return this.slotSelectionStore.selectedPatient;
    }

    get appointmentDate(): Date {
        return this.slotSelectionStore.appointmentDate;
    }


    steps: Step[] = [
        { id: CurrentView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CurrentView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CurrentView.REVIEW_AND_CONFIRM, label: "Review" },
        { id: CurrentView.PAYMENT, label: "Payment" },
    ];

    constructor() {
        this.slotSelectionStore = new SlotSelectionStore({ parentStore: this });
        this.consultationDetailsStore = new ConsultationDetailsStore({ parentStore: this });
        this.confirmationStore = new ConfirmationStore({ parentStore: this });
        this.paymentStore = new PaymentStore({ parentStore: this });
        makeObservable(this, {
            currentView: observable.ref,
            selectedSlot: computed,
            selectedPatient: computed,
            appointmentDate: computed,
            changeView: action,
        });
    }

    changeView(view: CurrentView) {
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
