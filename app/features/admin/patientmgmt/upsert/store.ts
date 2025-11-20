import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/patient-const";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import { getEmergencyContactRelationships, getPatientDetailsById, uploadPatientProfilePicture, upsertPatient } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PatientFormStore } from "./form-store";
import type { TFunction } from "i18next";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";

//region Context and Hook
export const PatientUpsertContext = createContext<PatientUpsertStore | null>(null);
export const usePatientUpsertStore = () => {
    const store = useContext(PatientUpsertContext);
    if (!store) {
        throw new Error("usePatientUpsertStore must be used within a PatientUpsertContext.Provider");
    }
    return store;
};

//region Types
export type PatientUpsertStoreProps = {
    patientId?: string | null;
    onLoadPatientDetails?: (patientDetails: PatientDetails) => void;
    onSave?: (patientDetails: PatientDetails) => void;
    sessionStore: SessionStore;
    t: TFunction;
}

//region Store
export class PatientUpsertStore {

    // Input Properties
    patientId: string | null;
    onLoadPatientDetails?: (patientDetails: PatientDetails) => void;
    onSave?: (patientDetails: PatientDetails) => void
    isUpdate: boolean;
    sessionStore: SessionStore;
    t: TFunction;

    // Form Store
    formStore: PatientFormStore;


    // Initial Data
    initDataState: DataState<void> = DataState.init();
    emergencyContactRelationships: string[] = [];
    patientDetails: PatientDetails | null = null;

    // Save State
    saveState: DataState<void> = DataState.init();

    // Emergency Contact Validation
    emergencyContactGroupError?: string;

    constructor(props?: PatientUpsertStoreProps) {
        // Input Props
        this.patientId = props?.patientId ?? null;
        this.onLoadPatientDetails = props?.onLoadPatientDetails;
        this.onSave = props?.onSave;
        this.isUpdate = !!this.patientId;
        this.sessionStore = props!.sessionStore;
        this.t = props!.t;

        // Form Store
        this.formStore = new PatientFormStore({ parentStore: this });

        makeObservable(this, {
            // Init Data and Save State
            initDataState: observable.ref,
            saveState: observable.ref,
            emergencyContactGroupError: observable,
            hasUnsavedChanges: computed,
            isFormValid: computed,
        });
    }

    //region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            // Load Emergency Contact Relationships
            this.emergencyContactRelationships = (await getEmergencyContactRelationships()).getOrThrow();

            // If update, load patient details and populate form
            if (this.isUpdate) {
                this.patientDetails = (await getPatientDetailsById(this.patientId!)).getOrThrow();
            }
            this.formStore.populateForm();

            // Call onLoadPatientDetails callback
            if (this.patientDetails) {
                this.onLoadPatientDetails?.(this.patientDetails);
            }

            // Set initDataState to data
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading initial data for PatientUpsertStore", error);
            const appError = toAppError(error);
            logger.error("Failed to load patient details", error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    updatePatientDetails(patientDetails: PatientDetails) {
        runInAction(() => {
            this.initDataState = DataState.loading();
        });
        this.patientDetails = patientDetails;
        this.formStore.populateForm();
        runInAction(() => {
            this.initDataState = DataState.data(undefined);
        });
    }


    //endregion


    //region Profile Picture Handling
    handleFileSelect(file: File | null) {
        this.updateProfilePicture(file);
    }

    async updateProfilePicture(file: File | null) {
        if (!this.isUpdate) {
            logger.error("Cannot upload profile picture for new patient");
            return;
        }
        let toastId: string | number | null = null;
        let loadingMessage, successMessage: string;
        if (file) {
            loadingMessage = "Uploading profile picture...";
            successMessage = "Profile picture uploaded successfully";
        }
        else {
            loadingMessage = "Removing profile picture...";
            successMessage = "Profile picture removed successfully";
        }
        try {
            toastId = toast.loading(loadingMessage);
            const patientDetails = (await uploadPatientProfilePicture({
                patientId: this.patientId!,
                file: file,
            })).getOrThrow();
            this.updatePatientDetails(patientDetails);
            toast.success(successMessage, { id: toastId! });
        }
        catch (error) {
            const appError = toAppError(error);
            logger.error("Error uploading profile picture", error);
            toast.error(appError.message, {
                description: appError.description,
                id: toastId!,
            });
        }
    }

    get maxProfilePictureSize(): number {
        return PROFILE_PICTURE_MAX_SIZE_IN_BYTES;
    }

    get profilePictureAllowedExtensions(): string[] {
        return PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS;
    }
    //endregion

    //region Save Action
    async savePatient() {
        // Explicitly validate the form and emergency contact group
        const formValid = this.formStore.form.validateForm();
        this.validateEmergencyContactGroup();

        if (!formValid || this.emergencyContactGroupError) {
            toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
            return null;
        }
        let toastId: string | number | null = null;
        let loadingMessage, successMessage: string;
        if (this.isUpdate) {
            loadingMessage = this.t("patient_updated_loading_message", { ns: patientManagementNamespace });
            successMessage = this.t("patient_updated_success_message", { ns: patientManagementNamespace });
        }
        else {
            loadingMessage = this.t("patient_create_loading_message", { ns: patientManagementNamespace });
            successMessage = this.t("patient_create_success_message", { ns: patientManagementNamespace });
        }
        try {
            toastId = toast.loading(loadingMessage);
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const patientDetails = (await upsertPatient(this.formStore.getUpsertRequest(), this.patientId)).getOrThrow();
            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            this.onSave?.(patientDetails);
            toast.success(successMessage, { id: toastId! });
        }
        catch (error) {
            const appError = toAppError(error);
            logger.error("Failed to save patient", error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
                id: toastId!,
            });
        }
    }

    get hasUnsavedChanges(): boolean {
        if (this.saveState.isSuccess) {
            return false;
        }
        return this.formStore.form.hasChanges;
    }

    get isFormValid(): boolean {
        const formValid = this.formStore.form.isValid;
        this.validateEmergencyContactGroup();
        return formValid && !this.emergencyContactGroupError;
    }

    //region Emergency Contact Validation
    validateEmergencyContactGroup() {
        const nameProvided = this.formStore.emergencyContactName.value.trim() !== "";
        const relationProvided = !!this.formStore.emergencyContactRelationship.value && this.formStore.emergencyContactRelationship.value.trim() !== "";
        const phoneProvided = this.formStore.emergencyContactPhone.value.trim() !== "";
        if (
            (nameProvided || relationProvided || phoneProvided) &&
            !(nameProvided && relationProvided && phoneProvided)
        ) {
            runInAction(() => {
                this.emergencyContactGroupError = this.t("field_emergency_contact_group_incomplete_error", { ns: patientManagementNamespace });
            });
        } else {
            runInAction(() => {
                this.emergencyContactGroupError = undefined;
            });
        }
    }
    //endregion

}
//endregion