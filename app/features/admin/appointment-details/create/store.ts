import type { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { makeObservable, observable } from "mobx";
import type { NavigateFunction } from "react-router";
import { ConsultationDetailsStore } from "../consulation/store";
import type { CreateAppointmentStep } from "../models/create-appointment-step";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import type { SelectedSlot } from "../models/selected-slot";
import { ReviewStore } from "../review/store";
import { SlotSelectStore } from "../slot-select/store";
import type { AppointmentDetailsStore } from "../store";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";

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
    consultationDetailsStore: ConsultationDetailsStore;
    confirmationStore: ReviewStore;

    // Initialize the steps
    steps: CreateAppointmentStep[] = [
        { id: CurrentAppointmentStepView.SLOT_AND_PATIENT, label: "Slot & Patient" },
        { id: CurrentAppointmentStepView.CONSULATION_DETAILS, label: "Consulation Details" },
        { id: CurrentAppointmentStepView.REVIEW_AND_CONFIRM, label: "Review" },
    ];

    constructor(props: CreateAppointmentStoreProps) {
        this.navigate = props.navigate;
        this.detailsStore = props.detailsStore;

        // Initialize sub-stores
        this.slotSelectionStore = new SlotSelectStore({ parentStore: this });
        this.consultationDetailsStore = new ConsultationDetailsStore({ parentStore: this });
        this.confirmationStore = new ReviewStore({ parentStore: this });

        makeObservable(this, {
            currentStepView: observable.ref,
        });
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

    get selectedPatient(): PatientListItem | null {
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