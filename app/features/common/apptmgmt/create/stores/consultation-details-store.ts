import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { CONSULTATION_REASON_MAX_LENGTH, CONSULTATION_SYMPTOMS_MAX_LENGTH } from "@/domain/common/const/consulation-const";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { DoctorConsultationFee } from "@/domain/common/models/doctor-consultation-fee";
import { verifySlotAvailability } from "@/domain/appt/services/apptmgmt-service";
import { getDoctorFeeByApptType } from "@/domain/usermgmt/services/doctor-consultation-fee-service";
import { buildFeeAmountValidator } from "@/domain/validation/appointment-validations";
import { buildNotNullValidator, buildStringValidatorFn } from "@/domain/validation/common-validations";
import type { TranscribeResult } from "@/features/transcribe";
import { ApiError } from "@/infra/api/api-error";
import { errorToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../store";
import { ConsultationDetailsTranscriptionSchema } from "../transcription-util";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";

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
    showConsultationFeeInfoModal: boolean;
    showConsultationModeField: boolean;
    allowFeeEditing: boolean;

    // Fee Loading State
    feeInfo: DoctorConsultationFee | null = null;
    isFeeLoading: boolean = false;
    isUsingFallbackFee: boolean = false;
    fallbackFeeModalOpen: boolean = false;
    isVerifyingSlot: boolean = false;

    // Form Fields
    form = new FieldsController();
    consultationMode!: FieldState<ConsultationMode | null>;
    clinicalCategory!: FieldState<ClinicalCategory | null>;
    apptType!: FieldState<ApptType | null>;
    reason!: FieldState<string>;
    symptoms!: FieldState<string>;
    fee!: FieldState<string>;
    hasMedicalReports!: FieldState<boolean | null>;
    //#endregion

    //#region Constructor
    constructor({ parentStore, showConsultationFeeInfoModal = false, showConsultationModeField = false, allowFeeEditing = true }: {
        parentStore: CreateApptStore;
        showConsultationFeeInfoModal?: boolean;
        showConsultationModeField?: boolean;
        allowFeeEditing?: boolean;
    }) {
        this.parentStore = parentStore;
        this.showConsultationFeeInfoModal = showConsultationFeeInfoModal;
        this.showConsultationModeField = showConsultationModeField;
        this.allowFeeEditing = allowFeeEditing;
        makeObservable(this, {
            feeInfo: observable,
            isFeeLoading: observable,
            isUsingFallbackFee: observable,
            fallbackFeeModalOpen: observable,
            setFallbackFeeModalOpen: action,
            isVerifyingSlot: observable,
        });

        // Initialize form fields
         this.consultationMode = this.form.field<ConsultationMode | null>(
            "consultationMode",
            showConsultationModeField ? null : ConsultationMode.ONLINE,
            {
                validator: showConsultationModeField
                    ? buildNotNullValidator(this.t('validation.consultationMode.required'))
                    : undefined,
            }
        );
        this.clinicalCategory = this.form.field<ClinicalCategory | null>("clinicalCategory", null, {
            validator: buildNotNullValidator(this.t('labels.clinicalCategory')),
        });
        this.apptType = this.form.field<ApptType | null>("apptType", null, {
            validator: buildNotNullValidator(this.t('labels.apptType')),
        });
        this.fee = this.form.field<string>("fee", '');
        this.hasMedicalReports = this.form.field<boolean | null>("hasMedicalReports", null, {
                    validator: buildNotNullValidator(this.t('validation.hasMedicalReports.required')),
                });
        this.reason = this.form.field<string>("reason", '', {
            validator: buildStringValidatorFn({
                label: this.t('labels.reason'),
                required: () => true,
                maxLength: () => CONSULTATION_REASON_MAX_LENGTH,
            }),
        });
        this.symptoms = this.form.field<string>("symptoms", '', {
            validator: buildStringValidatorFn({
                label: this.t('labels.symptoms'),
                required: () => false,
                maxLength: () => CONSULTATION_SYMPTOMS_MAX_LENGTH,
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

    get apptTypes(): ApptType[] {
        return this.parentStore.apptTypes;
    }

    get clinicalCategories(): ClinicalCategory[] {
        return this.parentStore.clinicalCategories;
    }
    get consultationModes(): ConsultationMode[] {
        return this.parentStore.consultationModes;
    }

    get fallbackFee(): DoctorConsultationFee {
        return this.parentStore.fallbackFee;
    }
    //#endregion

    //region Fee Management
    setFallbackFeeModalOpen(open: boolean) {
        this.fallbackFeeModalOpen = open;
    }

    updateFeeValidator(feeInfo: DoctorConsultationFee) {
        this.fee.setValidator(buildFeeAmountValidator({
            required: () => true,
            min: () => feeInfo.minAmount,
            max: () => feeInfo.maxAmount,
        }));
    }

    resetFeeState() {
        runInAction(() => {
            this.feeInfo = null;
            this.fee.set('');
            this.fee.setValidator(buildFeeAmountValidator({ required: true }));
            this.isFeeLoading = false;
            this.isUsingFallbackFee = false;
        });
    }

    applyFallbackFee() {
        runInAction(() => {
            this.feeInfo = this.fallbackFee;
            this.fee.set(this.fallbackFee.feeAmount.toString());
            this.updateFeeValidator(this.fallbackFee);
            this.isFeeLoading = false;
            this.isUsingFallbackFee = true;
            this.fallbackFeeModalOpen = false;
        });
    }

    changeDoctorFromFallbackModal() {
        runInAction(() => {
            this.fallbackFeeModalOpen = false;
            this.resetFeeState();
            this.apptType.set(null);
        });
        this.gotoSlotSelection();
    }


    //#region Fee Loading
    async loadFeeInfo() {
        try {
            runInAction(() => {
                this.isFeeLoading = true;
            });
            const feeInfo = (await getDoctorFeeByApptType({
                doctorId: this.selectedDoctorId,
                apptTypeId: this.apptType.value!.apptTypeId,
            })).getOrThrow();
            runInAction(() => {
                this.feeInfo = feeInfo;
                this.fee.set(feeInfo.feeAmount.toString());
                this.updateFeeValidator(feeInfo);
            });
        }
        catch (error) {
            logger.debug("loadFeeInfoForApptType: ", error);
            const appError = toAppError(error);
            if (error instanceof ApiError && error.statusCode === 404) {
                if (this.showConsultationFeeInfoModal) {
                    runInAction(() => {
                        this.fallbackFeeModalOpen = true;
                    });
                } else {
                    logger.debug("Fee not found for appointment type. Silently applying fallback fee.");
                    this.applyFallbackFee();
                }
            }
            else {
                errorToast(appError.message, { description: appError.description });
            }
        }
        finally {
            runInAction(() => {
                this.isFeeLoading = false;
            });
        }
    }
    //#endregion

    
    onApptTypeChange(apptType: ApptType | null) {
        this.resetFeeState();
        if (apptType) {
            this.loadFeeInfo();
        }
    }
    //#endregion

    //#region Transcription
    /**
     * Clears all form fields.
     */
    clearForm(): void {
        runInAction(() => {
            this.consultationMode.set(this.showConsultationModeField ? null : ConsultationMode.ONLINE);
            this.clinicalCategory.set(null);
            this.apptType.set(null);
            this.reason.set('');
            this.symptoms.set('');
            this.fee.set('');
            this.hasMedicalReports.set(null);
            this.resetFeeState();
        });
    }

    /**
     * Handles transcription result by applying it to the form.
     */
    applyConsultationDetailsTranscription(transcriptionResult: TranscribeResult): void {
        try {
            const data = ConsultationDetailsTranscriptionSchema.parse(transcriptionResult.data);

            // Handle clear command first, then populate with new data
            if (data.clearForm) {
                this.clearForm();
            }

            runInAction(() => {
                // Set form values with inline lookup
                if (data.clinicalCategoryId) {
                    const category = this.clinicalCategories.find(c => c.clinicalCategoryId === data.clinicalCategoryId);
                    if (category) this.clinicalCategory.set(category);
                }
                if (data.apptTypeId) {
                    const type = this.apptTypes.find(t => t.apptTypeId === data.apptTypeId);
                    if (type) {
                        this.apptType.set(type);
                        this.loadFeeInfo();
                    }
                }
                if (data.consultationModeValue) {
                    const mode = this.consultationModes.find(m => m.value === data.consultationModeValue);
                    if (mode) this.consultationMode.set(mode);
                }
                if (data.reason) this.reason.set(data.reason);
                if (data.symptoms) this.symptoms.set(data.symptoms);
                if (data.fee) this.fee.set(data.fee);
                if (data.hasMedicalReports !== null) this.hasMedicalReports.set(data.hasMedicalReports);
            });

            showApplyTranscriptionSuccess();
        } catch (e) {
            logger.error("Apply Consultation Details Transcription", e);
            showApplyTranscriptionError(e);
        }
    }
    //#endregion

    //#region Navigation
    async gotoReview(): Promise<void> {
        if (!this.form.validateForm()) {
            return;
        }
        try {
            runInAction(() => this.isVerifyingSlot = true);
            const slotSelectionStore = this.parentStore.slotSelectionStore;
            const result = await verifySlotAvailability({
                slotId: slotSelectionStore.selectedSlot!.slot.slotId,
                patientId: slotSelectionStore.selectedPatient!.patientId,
            });
            const response = result.getOrThrow();
            if (!response.isAvailable) {
                errorToast(this.t('errors.slotNotAvailable'));
                return;
            }
            this.parentStore.changeStepView(CreateApptStepId.REVIEW_AND_CONFIRM);
        } catch (error) {
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isVerifyingSlot = false);
        }
    }

    gotoSlotSelection(): void {
        this.parentStore.changeStepView(CreateApptStepId.SLOT_AND_PATIENT);
    }
    //endregion

}