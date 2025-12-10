import { AppError } from "@/core/error/app-error";
import { required } from "@/core/validation/common";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/shared-medical-data-service";
import { buildConsultationSymptomsValidator } from "@/domain/validation/appointment-validations";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../create/store";

//region Context and Hooks
export const ConsulationDetailsContext = createContext<ConsultationDetailsStore | null>(null);
export const useConsultationDetailsStore = () => {
    const store = useContext(ConsulationDetailsContext);
    if (!store) {
        throw new Error("useConsultationDetailsStore must be used within a ConsulationDetailsContext.Provider");
    }
    return store;
};
//endregion


//region Store
export class ConsultationDetailsStore {


    parentStore: CreateApptStore;

    // Initial Data
    apptTypes: ApptType[] = [];
    clinicalCategories: ClinicalCategory[] = [];
    initDataState: DataState<undefined> = DataState.init();

    // Form Fields
    form = new FieldsController();
    apptType!: FieldState<ApptType | null>;
    clinicalCategory!: FieldState<ClinicalCategory | null>;
    reason!: FieldState<string>;
    symptoms!: FieldState<string>;
    fee!: FieldState<string>;

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            initDataState: observable.ref,
        });

        // Initialize form fields
        this.apptType = this.form.field<ApptType | null>("apptType", null, {
            validator: required("Consultation type is required"),
        });
        this.clinicalCategory = this.form.field<ClinicalCategory | null>("clinicalCategory", null, {
            validator: required("Clinical category is required"),
        });
        this.reason = this.form.field<string>("reason", '', {
            validator: required("Reason is required"),
        });
        this.symptoms = this.form.field<string>("symptoms", '', {
            validator: buildConsultationSymptomsValidator({ required: false }),
        });
        this.fee = this.form.field<string>("fee", '', {
            validator: (value: string) => {
                if (!value || value.trim() === '') return null;
                const num = parseFloat(value);
                if (isNaN(num)) return "Fee must be a valid number";
                if (num < 0) return "Fee cannot be negative";
                return null;
            },
        });
    }

    //region Loading Initial Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const apptTypes = (await getApptTypes()).getOrThrow();
            const clinicalCategories = (await getClinicalCategories()).getOrThrow();
            this.apptTypes = apptTypes;
            this.clinicalCategories = clinicalCategories;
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
    //endregion




    //region Navigation
    gotoReview() {
        if (!this.form.validateForm()) {
            return;
        }
        this.parentStore.changeStepView(CreateApptStepId.REVIEW_AND_CONFIRM);
    }

    gotoSlotSelection(): void {
        this.parentStore.changeStepView(CreateApptStepId.SLOT_AND_PATIENT);
    }
    //endregion

}