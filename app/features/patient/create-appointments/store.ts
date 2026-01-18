import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import type { DoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { getFallbackFee } from "@/domain/usermgmt/services/doctor-consultation-fee-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
// We'll create these later or adapt them
// import { ConsultationDetailsStore } from "../consulation-details/store";
// import { ConfirmCreateApptStore } from "../review/store";
import { SlotSelectStore } from "./slot-select/store";
import type { SelectedSlot } from "../../admin/apptmgmt/models/selected-slot";
import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import type { ApptSchedulingPolicy } from "@/domain/appt/models/appt-configurations";
import { getApptSchedulingPolicy } from "@/domain/appt/services/apptmgmt-service";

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
    patientUser: CurrentPatientUser;
}

export enum CreateApptStepId {
    SLOT_SELECT = "SLOT_SELECT",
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
    patientUser: CurrentPatientUser;

    initDataState: DataState<void> = DataState.init();
    _configurations: ApptSchedulingPolicy | null = null;
    _apptTypes: ApptType[] = [];
    _clinicalCategories: ClinicalCategory[] = [];
    _fallbackFee: DoctorConsultationFee | null = null;

    currentStepId: CreateApptStepId = CreateApptStepId.SLOT_SELECT;

    // Sub-stores
    slotSelectionStore: SlotSelectStore;
    // consultationDetailsStore: ConsultationDetailsStore;
    // confirmationStore: ConfirmCreateApptStore;

    // Initialize the steps
    steps: CreateApptStep[];

    constructor({ navigate, t, patientUser }: CreateApptStoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.patientUser = patientUser;

        // Initialize the steps
        this.steps = [
            { id: CreateApptStepId.SLOT_SELECT, label: this.t('create.steps.slot') },
            { id: CreateApptStepId.CONSULTATION_DETAILS, label: this.t('create.steps.consultation') },
            { id: CreateApptStepId.REVIEW_AND_CONFIRM, label: this.t('create.steps.review') },
        ];

        // Initialize sub-stores
        this.slotSelectionStore = new SlotSelectStore({ parentStore: this });
        // this.consultationDetailsStore = new ConsultationDetailsStore({ parentStore: this });
        // this.confirmationStore = new ConfirmCreateApptStore({ parentStore: this });

        makeObservable(this, {
            currentStepId: observable.ref,
            changeStepView: action,
            initDataState: observable.ref,
        });
    }

    get selectedSlot(): SelectedSlot | null {
        return this.slotSelectionStore.selectedSlot;
    }

    get selectedPatient(): PatientListItem | null {
        // For patients, we automatically wrap the current patient user into a PatientListItem-like shape or just use the user info
        // The SlotSelectStore will handle this by pre-selecting the patient.
        return this.slotSelectionStore.selectedPatient;
    }

    get appointmentDate(): Date {
        return this.slotSelectionStore.apptDate;
    }

    get configurations(): ApptSchedulingPolicy {
        return this._configurations!;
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

            // Execute all initial data fetches
            const [configurationsRes, apptTypesRes, clinicalCategoriesRes, fallbackFeeRes] = await Promise.all([
                getApptSchedulingPolicy(),
                getApptTypes(),
                getClinicalCategories(),
                getFallbackFee(),
            ]);

            // Detailed checking for each result to identify source of error
            if (configurationsRes.isError()) {
                logger.error("Failed to load appt configurations", configurationsRes.error);
                throw configurationsRes.error;
            }
            if (apptTypesRes.isError()) {
                logger.error("Failed to load appt types", apptTypesRes.error);
                throw apptTypesRes.error;
            }
            if (clinicalCategoriesRes.isError()) {
                logger.error("Failed to load clinical categories", clinicalCategoriesRes.error);
                throw clinicalCategoriesRes.error;
            }
            if (fallbackFeeRes.isError()) {
                logger.error("Failed to load fallback fee", fallbackFeeRes.error);
                throw fallbackFeeRes.error;
            }

            // All successful
            this._configurations = configurationsRes.data!;
            this._apptTypes = apptTypesRes.data!;
            this._clinicalCategories = clinicalCategoriesRes.data!;
            this._fallbackFee = fallbackFeeRes.data!;

            runInAction(() => this.initDataState = DataState.data(undefined));
        }
        catch (error) {
            logger.error("CreateApptStore.loadInitData failed:", error);
            const appError = toAppError(error);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion

}
