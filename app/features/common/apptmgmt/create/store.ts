import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptSchedulingPolicy } from "@/domain/appt/models/appt-configurations";
import { getApptSchedulingPolicy } from "@/domain/appt/services/apptmgmt-service";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import type { DoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import { getFallbackFee } from "@/domain/usermgmt/services/doctor-consultation-fee-service";
import type { SelectedSlot } from "@/features/admin/apptmgmt/models/selected-slot";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { SelectedPatient } from "./models/selected-patient";
import { ConsultationDetailsStore } from "./stores/consultation-details-store";
import { PatientSlotSelectStore } from "./stores/patient-slot-select-store";
import { ConfirmCreateApptStore } from "./stores/review-store";
import { SlotSelectStore } from "./stores/staff-slot-select-store";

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
    patientUser: CurrentPatientUser | null;
    showConsultationModeField: boolean;
    showConsultationFeeInfoModal: boolean;
    allowFeeEditing: boolean;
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
    showConsultationModeField: boolean;
    showConsultationFeeInfoModal: boolean;
    allowFeeEditing: boolean;

    initDataState: DataState<void> = DataState.init();
    _shedulingPolicy: ApptSchedulingPolicy | null = null;
    _apptTypes: ApptType[] = [];
    _clinicalCategories: ClinicalCategory[] = [];
    _fallbackFee: DoctorConsultationFee | null = null;

    currentStepId: CreateApptStepId = CreateApptStepId.SLOT_AND_PATIENT;

    // Sub-stores
    slotSelectionStore: SlotSelectStore | PatientSlotSelectStore;
    consultationDetailsStore: ConsultationDetailsStore;
    confirmationStore: ConfirmCreateApptStore;
    consultationModes: ConsultationMode[] = ConsultationMode.list;

    // Initialize the steps
    steps: CreateApptStep[];

    constructor({ navigate, t, patientUser, showConsultationModeField = false, showConsultationFeeInfoModal = false, allowFeeEditing = true }: CreateApptStoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.showConsultationModeField = showConsultationModeField;
        this.showConsultationFeeInfoModal = showConsultationFeeInfoModal;
        this.allowFeeEditing = allowFeeEditing;

        // Initialize the steps
        this.steps = [
            { id: CreateApptStepId.SLOT_AND_PATIENT, label: this.t('create.steps.slot') },
            { id: CreateApptStepId.CONSULTATION_DETAILS, label: this.t('create.steps.consultation') },
            { id: CreateApptStepId.REVIEW_AND_CONFIRM, label: this.t('create.steps.review') },
        ];

        // Conditionally create slot selection store based on whether patientUser is provided
        if (patientUser) {
            this.slotSelectionStore = new PatientSlotSelectStore({ parentStore: this, patientUser });
        } else {
            this.slotSelectionStore = new SlotSelectStore({ parentStore: this });
        }
        this.consultationDetailsStore = new ConsultationDetailsStore({
            parentStore: this,
            showConsultationModeField,
            showConsultationFeeInfoModal,
            allowFeeEditing: this.allowFeeEditing,
        });
        this.confirmationStore = new ConfirmCreateApptStore({ parentStore: this });

        makeObservable(this, {
            currentStepId: observable.ref,
            consultationModes: observable,
            changeStepView: action,
            initDataState: observable.ref,
        });
    }

    get selectedSlot(): SelectedSlot | null {
        return this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): SelectedPatient | null {
        // Both stores should return SelectedPatient | null
        // SlotSelectStore will need to be updated in a future step
        return this.slotSelectionStore.selectedPatient as SelectedPatient | null;
    }

    get appointmentDate(): Date {
        return this.slotSelectionStore.apptDate;
    }

    get shedulingPolicy(): ApptSchedulingPolicy {
        return this._shedulingPolicy!;
    }

    get apptTypes(): ApptType[] {
        return this._apptTypes;
    }

    get clinicalCategories(): ClinicalCategory[] {
        return this._clinicalCategories;
    }

    get fallbackFee(): DoctorConsultationFee {
        return this._fallbackFee!;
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

    //#region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const [shedulingPolicy, apptTypes, clinicalCategories, fallbackFee] = await Promise.all([
                getApptSchedulingPolicy(),
                getApptTypes(),
                getClinicalCategories(),
                getFallbackFee(),
            ]);
            this._shedulingPolicy = shedulingPolicy.getOrThrow();
            this._apptTypes = apptTypes.getOrThrow();
            this._clinicalCategories = clinicalCategories.getOrThrow();
            this._fallbackFee = fallbackFee.getOrThrow();
            runInAction(() => this.initDataState = DataState.data(undefined));
        }
        catch (error) {
            logger.error("CreateApptStore.loadInitData", error);
            const appError = toAppError(error);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion

}
//#endregion
