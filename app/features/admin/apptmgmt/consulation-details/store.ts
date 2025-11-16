import { AppError } from "@/core/error/app-error";
import type { ConsultationSpecialty } from "@/domain/appt/models/consultation-specialty";
import { getConsulationTypes } from "@/domain/appt/services/apptmgmt-service";
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";
import { listDoctorFees } from "@/domain/usermgmt/services/staffs-service";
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
    specialities: ConsultationSpecialty[] = [];
    doctorFeeList: DoctorFeeListItem[] = [];
    initDataState: DataState<undefined> = DataState.init();

    // Form Fields
    form = new FieldsController();
    speciality!: FieldState<ConsultationSpecialty | null>;
    feeType!: FieldState<DoctorFeeListItem | null>;
    customFeeAmount!: FieldState<string>;
    reason!: FieldState<string>;
    symptoms!: FieldState<string>;

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            initDataState: observable.ref,
        });

        // Initialize form fields
        this.speciality = this.form.field<ConsultationSpecialty | null>("speciality", null);
        this.feeType = this.form.field<DoctorFeeListItem | null>("feeType", null);
        this.customFeeAmount = this.form.field<string>("customFeeAmount", "");

        this.reason = this.form.field<string>("reason", '');
        this.symptoms = this.form.field<string>("symptoms", '');
    }

    // region Update Field Values
    updateSpeciality(value: string): void {
        const selected = this.specialities.find(s => s.value === value) || null;
        this.speciality.set(selected);
    }

    updateFeeType(value: string): void {
        const selected = this.doctorFeeList.find(fee => String(fee.feeId) === value) || null;
        this.feeType.set(selected);
    }
    // endregion

    //region Loading Initial Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const doctorId = this.parentStore.slotSelectionStore.selectedSlot?.doctor.doctorId;
            const specialities = (await getConsulationTypes()).getOrThrow();
            const doctorFeeList = (await listDoctorFees(doctorId!)).getOrThrow();
            this.specialities = specialities;
            this.doctorFeeList = doctorFeeList;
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