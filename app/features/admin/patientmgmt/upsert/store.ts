import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/patient-const";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import { BloodType } from "@/domain/common/models/blood-type";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { getEmergencyContactRelationships, getPatientDetailsById, uploadPatientProfilePicture, upsertPatient, getAccountCreatedByOptions, getSalutationOptions, getBranchOptions, getMaritalStatusOptions } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PatientFormStore } from "./form-store";
import type { TFunction } from "i18next";
import { commonNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import type { TranscribeResult } from "@/features/transcribe";
import { parseInputTimeString } from "@/core/utils/date-input-format";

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
    formAction?: "create" | "update" | "self-registration";
}

//region Store
export class PatientUpsertStore {

    // Input Properties
    patientId: string | null;
    onLoadPatientDetails?: (patientDetails: PatientDetails) => void;
    onSave?: (patientDetails: PatientDetails) => void
    formAction: "create" | "update" | "self-registration" = "create";
    sessionStore: SessionStore;
    t: TFunction;

    // Form Store
    formStore: PatientFormStore;


    // Initial Data
    initDataState: DataState<void> = DataState.init();
    emergencyContactRelationships: string[] = [];
    accountCreatedByOptions: string[] = [];
    salutationOptions: string[] = [];
    maritalStatusOptions: string[] = [];
    branchOptions: string[] = [];
    patientDetails: PatientDetails | null = null;

    // Save State
    saveState: DataState<void> = DataState.init();

    // Emergency Contact Validation
    emergencyContactGroupError?: string;

    // OTP State
    isMobileOtpSent: boolean = false;
    isMobileVerified: boolean = false;
    otpTimer: number = 0;
    timerInterval: NodeJS.Timeout | null = null;

    isEmailOtpSent: boolean = false;
    isEmailVerified: boolean = false;
    emailOtpTimer: number = 0;
    emailTimerInterval: NodeJS.Timeout | null = null;

    // Profile Picture State - stored in memory until patient creation
    profilePictureFile: File | null = null;

    constructor(props?: PatientUpsertStoreProps) {
        // Input Props
        this.patientId = props?.patientId ?? null;
        this.onLoadPatientDetails = props?.onLoadPatientDetails;
        this.onSave = props?.onSave;
        this.formAction = props?.formAction ?? (this.patientId ? "update" : "create");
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

            // OTP Observables
            isMobileOtpSent: observable,
            isMobileVerified: observable,
            otpTimer: observable,
            isEmailOtpSent: observable,
            isEmailVerified: observable,
            emailOtpTimer: observable,
            canResendMobile: computed,
            canResendEmail: computed,

            // Profile Picture
            profilePictureFile: observable,
        });
    }

    get canResendMobile(): boolean {
        return this.otpTimer === 0;
    }

    get canResendEmail(): boolean {
        return this.emailOtpTimer === 0;
    }

    //region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            // Load Emergency Contact Relationships
            this.emergencyContactRelationships = (await getEmergencyContactRelationships()).getOrThrow();
            // Load Account Created By Options
            this.accountCreatedByOptions = (await getAccountCreatedByOptions()).getOrThrow();
            // Load Salutation Options
            this.salutationOptions = (await getSalutationOptions()).getOrThrow();
            // Load Marital Status Options
            this.maritalStatusOptions = (await getMaritalStatusOptions()).getOrThrow();
            // Load Branch Options
            this.branchOptions = (await getBranchOptions()).getOrThrow();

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
        // For new patient creation (create or self-registration), store file in memory
        if (!this.isUpdate) {
            runInAction(() => {
                this.profilePictureFile = file;
            });
            logger.debug("Selected file name is ", file?.name);
            return;
        }

        // For existing patients, upload immediately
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

    get isUpdate(): boolean {
        return !!this.patientId;
    }
    get isSelfRegistration(): boolean {
        return this.formAction === "self-registration";
    }

    //region OTP Methods
    startOtpTimer() {
        this.isMobileOtpSent = true;
        this.otpTimer = 30;
        this.clearOtpTimer();

        this.timerInterval = setInterval(() => {
            runInAction(() => {
                if (this.otpTimer > 0) {
                    this.otpTimer--;
                } else {
                    this.clearOtpTimer();
                }
            });
        }, 1000);
    }

    clearOtpTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    verifyMobileOtp() {
        if (this.formStore.mobileOtp.value === '123456') {
            runInAction(() => {
                this.isMobileVerified = true;
                this.clearOtpTimer();
            });
            toast.success("Mobile number verified successfully!");
        } else {
            toast.error("Invalid OTP. Please try again.");
        }
    }

    resendOtp() {
        if (!this.formStore.phone.value) return;
        this.startOtpTimer();
    }

    startEmailOtpTimer() {
        this.isEmailOtpSent = true;
        this.emailOtpTimer = 30;
        this.clearEmailOtpTimer();

        this.emailTimerInterval = setInterval(() => {
            runInAction(() => {
                if (this.emailOtpTimer > 0) {
                    this.emailOtpTimer--;
                } else {
                    this.clearEmailOtpTimer();
                }
            });
        }, 1000);
    }

    clearEmailOtpTimer() {
        if (this.emailTimerInterval) {
            clearInterval(this.emailTimerInterval);
            this.emailTimerInterval = null;
        }
    }

    verifyEmailOtp() {
        if (this.formStore.emailOtp.value === '123456') {
            runInAction(() => {
                this.isEmailVerified = true;
                this.clearEmailOtpTimer();
            });
            toast.success("Email verified successfully!");
        } else {
            toast.error("Invalid OTP. Please try again.");
        }
    }

    resendEmailOtp() {
        if (!this.formStore.email.value) return;
        this.startEmailOtpTimer();
    }
    //endregion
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
            if (this.isSelfRegistration) {
                loadingMessage = "Registering...";
                successMessage = "Registration successful";
            } else {
                loadingMessage = this.t("patient_create_loading_message", { ns: patientManagementNamespace });
                successMessage = this.t("patient_create_success_message", { ns: patientManagementNamespace });
            }
        }
        try {
            toastId = toast.loading(loadingMessage);
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const patientDetails = (await upsertPatient(this.formStore.getUpsertRequest(), this.patientId)).getOrThrow();

            // If this is a new patient (create or self-registration) and we have a profile picture, upload it now
            if (!this.isUpdate && this.profilePictureFile) {
                try {
                    const updatedPatientDetails = (await uploadPatientProfilePicture({
                        patientId: patientDetails.patientId,
                        file: this.profilePictureFile,
                    })).getOrThrow();
                    runInAction(() => {
                        this.profilePictureFile = null;
                        this.saveState = DataState.data(undefined);
                    });
                    this.onSave?.(updatedPatientDetails);
                    toast.success(successMessage, { id: toastId! });
                    return updatedPatientDetails;
                } catch (picError) {
                    // If profile picture upload fails, still consider save successful but log error
                    logger.error("Error uploading patient profile picture after creation", picError);
                    runInAction(() => {
                        this.profilePictureFile = null;
                        this.saveState = DataState.data(undefined);
                    });
                    this.onSave?.(patientDetails);
                    const picAppError = toAppError(picError);
                    toast.warning("Patient created, but profile picture upload failed: " + picAppError.message, { id: toastId! });
                    return patientDetails;
                }
            }

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            this.onSave?.(patientDetails);
            toast.success(successMessage, { id: toastId! });
            return patientDetails;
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

    //#region Voice Prompt
    getPrompt(): string {
        return `
    branch: one of ["Branch 1", "Branch 2",, "Branch 3",, "Branch 4", "Branch 5"],
    hospitalNo: string,
    registrationDate: date string in DD-MM-YYYY format,
    registrationTime: string in HH:MM format,
    accountCreatedBy: one of ["Self", "Parent", "Spouse", "Guardian", "Others"],
    salutation: one of ["Ms", "Mrs"],
    name: string,
    date of birth: date string in DD-MM-YYYY format,
    age: number,

    phone: string,
    whatsappNo: string,
    phoneSecondary: string,
    email: string,

    occupation: string,
    maritalStatus: one of ["Single", "Married", "Divorced", "Widowed"],
    bloodGroup: one of ["A+","A-","B+","B-", "AB+","AB-" "O+","O-"],
    
    menstrualCycle: One of ["Regular", "Irregular", "Menopause","Amenorrhea","Hysterectomy (Surgical)"],

    addressLine1: string,
    addressLine2: string,
    city: string,
    state: string,
    country: string,
    pincode: string,
    comments: string,
    husbandName: string,
    husbandOccupation: string,
    husbandBloodGroup: one of ["A+","A-","B+","B-", "AB+","AB-" "O+","O-"],
   

    emergencyContactName: string,
    emergencyContactRelationship: one of ["Parent", "Spouse", "Sibling", "Friend", "Relative", "Guardian", "Others"],
    emergencyContactPhone: string,

    
    
    `;
    }

    private parseDateDDMMYYYY(dateStr: string): Date | null {
        if (!dateStr) return null;
        const parts = dateStr.trim().split('-');
        if (parts.length !== 3) return null;

        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1; // Months are 0-indexed
        const year = parseInt(parts[2], 10);

        const date = new Date(year, month, day);

        // Validate date
        if (isNaN(date.getTime())) return null;

        return date;
    }
    //#endregion

    //#region Handle Voice
    handleVoiceResult(json: TranscribeResult) {
        const data = json.data;

        if (data.branch) this.formStore.branch.set(data.branch);
        if (data.hospitalNo) this.formStore.hospitalNo.set(data.hospitalNo);
        if (data.registrationDate) {
            const date = this.parseDateDDMMYYYY(data.registrationDate);
            if (date) this.formStore.registrationDate.set(date);
        }
        if (data.registrationTime) {
            const time = parseInputTimeString(data.registrationTime);
            if (time) this.formStore.registrationTime.set(time);
        }
        if (data.accountCreatedBy) this.formStore.accountCreatedBy.set(data.accountCreatedBy);
        if (data.salutation) this.formStore.salutation.set(data.salutation);
        if (data.name) this.formStore.name.set(data.name);

        const dobStr = data.dob || data['date of birth'];
        if (dobStr) {
            const date = this.parseDateDDMMYYYY(dobStr);
            if (date) this.formStore.dob.set(date);
        }
        if (data.age) this.formStore.age.set(data.age);

        if (data.phone) this.formStore.phone.set(data.phone);
        if (data.whatsappNo) this.formStore.whatsappNo.set(data.whatsappNo);
        if (data.phoneSecondary) this.formStore.phoneSecondary.set(data.phoneSecondary);
        if (data.email) this.formStore.email.set(data.email);

        if (data.occupation) this.formStore.occupation.set(data.occupation);
        if (data.maritalStatus) this.formStore.maritalStatus.set(data.maritalStatus);
        if (data.bloodGroup) {
            // Try 1: If both group and Rh factor are provided separately
            if (data.bloodRhFactor) {
                const bloodType = BloodType.fromGroupAndRh(data.bloodGroup, data.bloodRhFactor);
                if (bloodType) this.formStore.bloodType.set(bloodType);
            }
            // Try 2: Treat bloodGroup as the full label (e.g. "A+")
            else {
                const normalizedInput = data.bloodGroup.replace(/\s/g, '').toUpperCase();
                const bloodType = BloodType.values.find(bt => bt.label.toUpperCase() === normalizedInput);
                if (bloodType) this.formStore.bloodType.set(bloodType);
            }
        }

        if (data.menstrualCycle) {
            const normalizedInput = data.menstrualCycle.trim().toUpperCase();
            const cycle = MenstrualCycle.values.find(mc =>
                mc.value === normalizedInput ||
                mc.label.toUpperCase() === normalizedInput
            );
            if (cycle) this.formStore.menstrualCycle.set(cycle);
        }
        if (data.addressLine1) this.formStore.addressLine1.set(data.addressLine1);
        if (data.addressLine2) this.formStore.addressLine2.set(data.addressLine2);
        if (data.city) this.formStore.city.set(data.city);
        if (data.state) this.formStore.state.set(data.state);
        if (data.country) this.formStore.country.set(data.country);
        if (data.pincode) this.formStore.pincode.set(data.pincode);
        if (data.comments) this.formStore.basicComments.set(data.comments);

        if (data.husbandName) this.formStore.husbandName.set(data.husbandName);
        if (data.husbandOccupation) this.formStore.husbandOccupation.set(data.husbandOccupation);
        if (data.husbandBloodGroup) {
            // Try 1: If both group and Rh factor are provided separately
            if (data.husbandBloodRhFactor) {
                const husbandBloodType = BloodType.fromGroupAndRh(data.husbandBloodGroup, data.husbandBloodRhFactor);
                if (husbandBloodType) this.formStore.husbandBloodType.set(husbandBloodType);
            }
            // Try 2: Treat bloodGroup as the full label (e.g. "A+")
            else {
                const normalizedInput = data.husbandBloodGroup.replace(/\s/g, '').toUpperCase();
                const husbandBloodType = BloodType.values.find(bt => bt.label.toUpperCase() === normalizedInput);
                if (husbandBloodType) this.formStore.husbandBloodType.set(husbandBloodType);
            }
        }
        if (data.emergencyContactName) this.formStore.emergencyContactName.set(data.emergencyContactName);
        if (data.emergencyContactRelationship) this.formStore.emergencyContactRelationship.set(data.emergencyContactRelationship);
        if (data.emergencyContactPhone) this.formStore.emergencyContactPhone.set(data.emergencyContactPhone);


    }
    //#endregion

    //#endregion

}
//endregion