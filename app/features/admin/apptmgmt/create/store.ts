import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { TFunction } from "i18next";
import { action, makeObservable, observable } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { ConsultationDetailsStore } from "../consulation-details/store";
import type { SelectedSlot } from "../models/selected-slot";
import { ConfirmCreateApptStore } from "../review/store";
import { SlotSelectStore } from "../slot-select/store";

//region Context and Hooks
export const CreateApptContext = createContext<CreateApptStore | null>(null);
export function useCreateApptStore(): CreateApptStore {
    const store = useContext(CreateApptContext);
    if (!store) {
        throw new Error("useCreateApptStore must be used within a CreateApptContext.Provider");
    }
    return store;
}
//endregion


//region Types
export type CreateApptStoreProps = {
    navigate: NavigateFunction;
    t: TFunction;
}

export enum CreateApptStepId {
    SLOT_AND_PATIENT = "SLOT_AND_PATIENT",
    CONSULTATION_DETAILS = "CONSULTATION_DETAILS",
    REVIEW_AND_CONFIRM = "REVIEW_AND_CONFIRM",
}

export interface CreateApptStep {
    id: CreateApptStepId;
    label: string;
}
//endregion


//region Store
export class CreateApptStore {

    // Details Store and Current Step
    navigate: NavigateFunction;
    t: TFunction;

    currentStepId: CreateApptStepId = CreateApptStepId.SLOT_AND_PATIENT;

    // Sub-stores
    slotSelectionStore: SlotSelectStore;
    consultationDetailsStore: ConsultationDetailsStore;
    confirmationStore: ConfirmCreateApptStore;

    // Initialize the steps
    steps: CreateApptStep[];

    constructor({ navigate, t }: CreateApptStoreProps) {
        this.navigate = navigate;
        this.t = t;

        // Initialize the steps
        this.steps = [
            { id: CreateApptStepId.SLOT_AND_PATIENT, label: this.t('create.steps.slot') },
            { id: CreateApptStepId.CONSULTATION_DETAILS, label: this.t('create.steps.consultation') },
            { id: CreateApptStepId.REVIEW_AND_CONFIRM, label: this.t('create.steps.review') },
        ];

        // Initialize sub-stores
        this.slotSelectionStore = new SlotSelectStore({ t: this.t, parentStore: this });
        this.consultationDetailsStore = new ConsultationDetailsStore({ parentStore: this });
        this.confirmationStore = new ConfirmCreateApptStore({ parentStore: this });

        makeObservable(this, {
            currentStepId: observable.ref,
            changeStepView: action,
        });
    }

    get selectedSlot(): SelectedSlot | null {
        return this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): PatientListItem | null {
        return this.slotSelectionStore.selectedPatient;
    }

    get appointmentDate(): Date {
        return this.slotSelectionStore.appointmentDate;
    }

    //region Step Management
    changeStepView(stepId: CreateApptStepId) {
        this.currentStepId = stepId;
    }

    getCurrentStepIndex(): number {
        return this.steps.findIndex(step => step.id === this.currentStepId);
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
    //endregion

}