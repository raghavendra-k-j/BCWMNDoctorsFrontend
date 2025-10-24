import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { ConsultationStore } from "../consulation/store";
import type { CreateAppointmentStep } from "../models/create-appointment-step";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import type { SelectedSlot } from "../models/selected-slot";
import { PaymentStore } from "../payment/store";
import { ReviewStore } from "../review/store";
import { SlotSelectStore } from "../slot-select/store";
import type { AppointmentDetailsStore } from "../store";

export type CreateAppointmentStoreProps = {
    navigate: NavigateFunction;
    detailsStore: AppointmentDetailsStore | null;
}

export class CreateAppointmentStore {

    // Details Store and Current Step
    navigate: NavigateFunction;
    detailsStore: AppointmentDetailsStore | null = null;
    currentStepView: CurrentAppointmentStepView = CurrentAppointmentStepView.SLOT_AND_PATIENT;

    // Sub-stores
    slotSelectionStore: SlotSelectStore;
    consultationDetailsStore: ConsultationStore;
    confirmationStore: ReviewStore;
    paymentStore: PaymentStore;

    // Initialize the steps
    steps: CreateAppointmentStep[] = [
        { id: CurrentAppointmentStepView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CurrentAppointmentStepView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CurrentAppointmentStepView.REVIEW_AND_CONFIRM, label: "Review" },
        { id: CurrentAppointmentStepView.PAYMENT, label: "Payment" },
    ];

    constructor(props: CreateAppointmentStoreProps) {
        this.navigate = props.navigate;
        this.detailsStore = props.detailsStore;

        // Initialize sub-stores
        this.slotSelectionStore = new SlotSelectStore({ parentStore: this });
        this.consultationDetailsStore = new ConsultationStore({ parentStore: this });
        this.confirmationStore = new ReviewStore({ parentStore: this });
        this.paymentStore = new PaymentStore({ parentStore: this });

        makeObservable(this, {
            currentStepView: observable.ref,
        });

        this.doInitSetup();
    }

    private doInitSetup() {
        if (this.detailsStore) {
            runInAction(() => {
                this.currentStepView = CurrentAppointmentStepView.PAYMENT;
            });
        }
    }

    get isAppointmentExists(): boolean {
        return this.detailsStore !== null;
    }

    get details() {
        return this.detailsStore!.details;
    }

    get selectedSlot(): SelectedSlot | null {
        if (this.isAppointmentExists) {
            throw new Error("Appointment is already created. Selected slot is not applicable. use details.appointmentSlot instead.");
        }
        return this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): PatientLookupItem | null {
        if (this.isAppointmentExists) {
            throw new Error("Appointment is already created. Selected patient is not applicable. use details.patient instead.");
        }
        return this.slotSelectionStore.selectedPatient;
    }

    get appointmentDate(): Date {
        if (this.isAppointmentExists) {
            return this.details.appointmentSlot.date;
        }
        return this.slotSelectionStore.appointmentDate;
    }

    changeView(view: CurrentAppointmentStepView) {
        this.currentStepView = view;
    }

    getCurrentStepIndex(): number {
        return this.steps.findIndex(step => step.id === this.currentStepView);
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