import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { required } from "@/core/validation/common";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import type { DoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { getApptTypes, getClinicalCategories } from "@/domain/common/services/master-data-service";
import { getDoctorFeeByApptType } from "@/domain/usermgmt/services/doctor-consultation-fee-service";
import { buildConsultationReasonValidator, buildConsultationSymptomsValidator, buildFeeAmountValidator } from "@/domain/validation/appointment-validations";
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

    //#region Properties
    parentStore: CreateApptStore;

    // Initial Data
    apptTypes: ApptType[] = [];
    clinicalCategories: ClinicalCategory[] = [];
    feeInfo: DoctorConsultationFee | null = null;
    initDataState: DataState<undefined> = DataState.init();
    feeLoadingState: DataState<undefined> = DataState.init();

    // Form Fields
    form = new FieldsController();
    apptType!: FieldState<ApptType | null>;
    clinicalCategory!: FieldState<ClinicalCategory | null>;
    reason!: FieldState<string>;
    symptoms!: FieldState<string>;
    fee!: FieldState<string>;
    //#endregion

    //#region Constructor
    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            initDataState: observable.ref,
            feeInfo: observable.ref,
            feeLoadingState: observable.ref,
        });

        // Initialize form fields
        this.apptType = this.form.field<ApptType | null>("apptType", null, {
            validator: required(this.t('consultation.validation.type')),
        });
        this.clinicalCategory = this.form.field<ClinicalCategory | null>("clinicalCategory", null, {
            validator: required(this.t('consultation.validation.category')),
        });
        this.reason = this.form.field<string>("reason", '', {
            validator: buildConsultationReasonValidator(),
        });
        this.symptoms = this.form.field<string>("symptoms", '', {
            validator: buildConsultationSymptomsValidator({ required: false }),
        });
        this.fee = this.form.field<string>("fee", '', {
            validator: buildFeeAmountValidator({
                required: true,
            }),
        });
    }
    //#endregion

    //#region Common Getters
    get t() {
        return this.parentStore.t;
    }

    get selectedDoctorId(): string {
        return this.parentStore.slotSelectionStore.selectedSlot!.doctor!.doctorId;
    }
    //#endregion

    //region Loading Initial Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const [apptTypesResult, clinicalCategoriesResult] = await Promise.all([
                getApptTypes(),
                getClinicalCategories(),
            ]);
            this.apptTypes = apptTypesResult.getOrThrow();
            this.clinicalCategories = clinicalCategoriesResult.getOrThrow();
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("loadInitData: ", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Fee Management
    updateFeeInfo(feeInfo: DoctorConsultationFee | null) {
        runInAction(() => {
            this.feeInfo = feeInfo;
        });
    }

    //#region Load Fee Info
    async loadFeeInfo() {
        try {
            runInAction(() => {
                this.feeLoadingState = DataState.loading();
            });
            let feeInfo = (await getDoctorFeeByApptType({
                doctorId: this.selectedDoctorId,
                apptTypeId: this.apptType.value!.apptTypeId,
            })).getOrThrow();
            runInAction(() => {
                this.feeInfo = feeInfo;
                this.feeLoadingState = DataState.data(undefined);
                // Set the default fee amount from the loaded doctor consultation fee
                if (feeInfo) {
                    this.fee.set(feeInfo.feeAmount.toString());
                }
            });
        }
        catch (error) {
            logger.debug("loadFeeInfoForApptType: ", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.feeLoadingState = DataState.error(appError);
            });
        }
    }

    onApptTypeChange(apptType: ApptType | null) {
        if (apptType) {
            this.loadFeeInfo();
        }
        else {
            this.updateFeeInfo(null);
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