import { AppError } from "@/core/error/app-error";
import { validateConsulationReason, validateConsulationSymptoms } from "@/domain/validation/appointment-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import { ConsultationSpecialty } from "../../../../domain/appt/models/consultation-specialty";
import type { CreateApptStore } from "../create/store";
import { createContext, useContext } from "react";

//region Context and Hooks
export const ConsultationDetailsContext = createContext<ConsultationDetailsStore | null>(null);
export const useConsultationDetailsStore = () => {
    const store = useContext(ConsultationDetailsContext);
    if (!store) {
        throw new Error("useConsultationDetailsStore must be used within a ConsultationDetailsContext.Provider");
    }
    return store;
};
//endregion

export class ConsultationDetailsStore {


    parentStore: CreateApptStore;

    speciality: InputValue<ConsultationSpecialty | null> = new InputValue<ConsultationSpecialty | null>(null);
    reason = new InputValue<string>('');
    symptoms = new InputValue<string>('');

    specialities: ConsultationSpecialty[] = [];
    initDataState: DataState<undefined> = DataState.init();

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            initDataState: observable.ref,
        });
        this.initValidators();
    }

    initValidators() {
        this.reason.validator = (value) => validateConsulationReason(value);
        this.symptoms.validator = (value) => validateConsulationSymptoms(value, { required: false });
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const result = (await getConsultationTypes()).getOrThrow();
            this.specialities = result;
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    updateSpeciality(value: string | null): void {
        let resolved: ConsultationSpecialty | null = null;
        if (value) {
            resolved = this.specialities.find(s => s.value === value) || null;
        }
        this.speciality.set(resolved);
    }

    validateFields(): boolean {
        const fields = [this.speciality, this.reason, this.symptoms];
        const isValid = validateInputValues(fields);
        if (!isValid) {
            toast.error("Please correct the errors in the form before proceeding.");
            return false;
        }
        return true;
    }

    gotoReview() {
        if (!this.validateFields()) {
            return;
        }
        this.parentStore.changeStepView(CurrentAppointmentStepView.REVIEW_AND_CONFIRM);
    }

    backToSlotSelection(): void {
        this.parentStore.changeStepView(CurrentAppointmentStepView.SLOT_AND_PATIENT);
    }


}