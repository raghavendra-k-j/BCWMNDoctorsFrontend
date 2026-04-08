import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { PROFILE_PICTURE_ALLOWED_FILE_EXTENSIONS, PROFILE_PICTURE_MAX_SIZE_IN_BYTES } from "@/domain/common/const/patient-const";
import { BloodType } from "@/domain/common/models/blood-type";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { DEFAULT_ONLINE_BRANCH_NAME } from "@/domain/facilitymgmt/constants/branch-const";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import type { PatientSignupRes } from "@/domain/patientmgmt/models/patient-signup-models";
import { getAccountCreatedByOptions, getBranchOptions, getEmergencyContactRelationships, getMaritalStatusOptions, getPatientDetailsById, getRegistrationModeOptions, getSalutationOptions, patientSignup, uploadPatientProfilePicture, upsertPatient } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import type { TranscribeResult } from "@/features/transcribe";
import { baseNamespace, patientManagementNamespace } from "@/i18n/namespaces";
import { errorToast, loadingToast, successToast, warningToast, validationErrorToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PatientFormStore } from "./form-store";
import { buildTranscriptionPrompt, handleTranscriptionResult as handlePatientTranscriptionResult } from "./transcription-utils";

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
    onSave?: (patientDetails: PatientDetails | PatientSignupRes) => void;
    onPatientDetailsUpdate?: (patientDetails: PatientDetails) => void;
    sessionStore: SessionStore;
    t: TFunction;
    formAction?: "create" | "update" | "self-registration";
}

//region Store
export class PatientUpsertStore {

    // Input Properties
    patientId: string | null;
    onLoadPatientDetails?: (patientDetails: PatientDetails) => void;
    onSave?: (patientDetails: PatientDetails | PatientSignupRes) => void
    onPatientDetailsUpdate?: (patientDetails: PatientDetails) => void;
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
    registrationModeOptions: string[] = [];
    branchOptions: BranchListItem[] = [];
    patientDetails: PatientDetails | null = null;

    // Save State
    saveState: DataState<void> = DataState.init();

    // Mandatory Fields Error State
    emptyMandatoryFields: string[] = [];

    // Emergency Contact Validation
    emergencyContactGroupError?: string;

    // Address Autofill state
    locationState: "idle" | "checking" | "loading" | "prompt" | "success" | "denied" | "error" = "idle";
    locationErrorMsg?: string;
    locationAccuracy?: number;

    // Salutation confirmation
    showSalutationConfirm: boolean = false;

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
        this.onPatientDetailsUpdate = props?.onPatientDetailsUpdate;
        this.formAction = props?.formAction ?? (this.patientId ? "update" : "create");
        this.sessionStore = props!.sessionStore;
        this.t = props!.t;


        // Form Store
        this.formStore = new PatientFormStore({ parentStore: this });

        makeObservable(this, {
            // Init Data and Save State
            initDataState: observable.ref,
            saveState: observable.ref,
            emptyMandatoryFields: observable,
            emergencyContactGroupError: observable,
            locationState: observable,
            locationErrorMsg: observable,
            locationAccuracy: observable,
            hasUnsavedChanges: computed,
            hasUserInput: computed,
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

            // Salutation confirmation
            showSalutationConfirm: observable,
        });
    }

    setShowSalutationConfirm(show: boolean) {
        runInAction(() => {
            this.showSalutationConfirm = show;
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
                this.emptyMandatoryFields = [];
            });
            // Load Emergency Contact Relationships
            this.emergencyContactRelationships = (await getEmergencyContactRelationships()).getOrThrow();
            // Load Account Created By Options
            this.accountCreatedByOptions = (await getAccountCreatedByOptions()).getOrThrow();
            // Load Salutation Options
            this.salutationOptions = (await getSalutationOptions()).getOrThrow();
            // Load Marital Status Options
            this.maritalStatusOptions = (await getMaritalStatusOptions()).getOrThrow();
            // Load Registration Mode Options
            this.registrationModeOptions = (await getRegistrationModeOptions()).getOrThrow();
            // Load Branch Options
            this.branchOptions = (await getBranchOptions()).getOrThrow();

            // For new patient creation (create/self-registration), automatically set branch to "Online"
            if (!this.isUpdate) {
                const onlineBranch = this.branchOptions.find(b => b.name.toLowerCase() === DEFAULT_ONLINE_BRANCH_NAME);
                if (onlineBranch) {
                    runInAction(() => {
                        this.formStore.branch.set(onlineBranch);
                    });
                }
            }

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

            // Trigger address detection for new registrations (create or self-registration)
            if (this.isSelfRegistration || this.formAction === "create") {
                this.detectLocationAndFillAddress();
            }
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

        // Notify parent stores (like PatientDetailsStore) to update their data
        this.onPatientDetailsUpdate?.(patientDetails);

        // Update session if patient is editing their OWN profile
        // Check: logged-in user IS patient AND editing their own patientId
        if (this.sessionStore.isPatientLoggedIn &&
            this.sessionStore.patientUser.userId === this.patientId) {
            this.sessionStore.updateProfilePictureUrl(patientDetails.profilePictureUrl);
        }
    }


    //region Geolocation Address Filling
    async detectLocationAndFillAddress() {
        runInAction(() => {
            this.locationState = "checking";
            this.locationErrorMsg = undefined;
            this.locationAccuracy = undefined;
        });

        if (!navigator.geolocation) {
            runInAction(() => {
                this.locationState = "error";
                this.locationErrorMsg = "Geolocation is not supported by your browser.";
            });
            return;
        }

        if (!navigator.permissions) {
            setTimeout(() => {
                runInAction(() => { this.locationState = "prompt"; });
            }, 500);
            return;
        }

        try {
            const perm = await navigator.permissions.query({ name: 'geolocation' });

            const handle = (s: string) => {
                runInAction(() => {
                    if (s === 'granted') {
                        this.locationState = "loading";
                        this.requestLocation();
                    }
                    else if (s === 'denied') {
                        this.locationState = "denied";
                    }
                    else {
                        this.locationState = "prompt";
                    }
                });
            };

            handle(perm.state);
            perm.onchange = () => handle(perm.state);
        } catch {
            setTimeout(() => {
                runInAction(() => { this.locationState = "prompt"; });
            }, 500);
        }
    }

    requestLocation() {
        runInAction(() => {
            this.locationState = "loading";
        });

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude, accuracy } = position.coords;
                try {
                    const res = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
                        { headers: { 'Accept-Language': 'en' } }
                    );
                    if (!res.ok) throw new Error('Geocode request failed');
                    const data = await res.json();

                    if (data && data.address) {
                        const a = data.address;
                        runInAction(() => {
                            const road = a.road || '';
                            const city = a.city || a.town || a.village || a.municipality || '';
                            const state = a.state || '';
                            const pincode = a.postcode || '';
                            const country = a.country || 'India';

                            if (city) this.formStore.city.set(city);
                            if (state) this.formStore.state.set(state);
                            if (pincode) this.formStore.pincode.set(pincode);
                            if (country) this.formStore.country.set(country);

                            const addressLine1Str = [a.house_number, road].filter(Boolean).join(' ');
                            if (addressLine1Str && !this.formStore.addressLine1.value) {
                                this.formStore.addressLine1.set(addressLine1Str);
                            }

                            this.locationState = "success";
                            this.locationAccuracy = accuracy;
                        });
                    } else {
                        throw new Error('No address found');
                    }
                } catch (error) {
                    logger.error("Error reverse geocoding address", error);
                    runInAction(() => {
                        this.locationState = "error";
                        this.locationErrorMsg = "Couldn't convert coordinates to an address. Please fill in manually.";
                    });
                }
            },
            (error) => {
                logger.debug("Geolocation error", error);
                runInAction(() => {
                    if (error.code === 1) {
                        this.locationState = "denied";
                    } else {
                        this.locationState = "error";
                        this.locationErrorMsg = "Location unavailable. Please enter your address manually.";
                    }
                });
            },
            {
                enableHighAccuracy: false,
                timeout: 12000,
                maximumAge: 60000
            }
        );
    }
    //endregion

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
            logger.debug("Selected file name  is ", file?.name);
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
            toastId = loadingToast(loadingMessage);
            const patientDetails = (await uploadPatientProfilePicture({
                patientId: this.patientId!,
                file: file,
            })).getOrThrow();
            this.updatePatientDetails(patientDetails);
            successToast(successMessage, { id: toastId! });
        }
        catch (error) {
            const appError = toAppError(error);
            logger.error("Error uploading profile picture", error);
            errorToast(appError.message, {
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


    //region Save Action
    async savePatient(skipSalutationCheck: boolean = false) {
        if (!skipSalutationCheck) {
            const husbandName = this.formStore.husbandName.value?.trim() || "";
            const salutation = this.formStore.salutation.value;
            if (husbandName.length > 0 && salutation === "Ms") {
                this.setShowSalutationConfirm(true);
                return null;
            }
        }

        // Explicitly validate the form and emergency contact group
        const formValid = this.formStore.form.validateForm();
        this.validateEmergencyContactGroup();

        if (!formValid || this.emergencyContactGroupError) {
            const errors = this.formStore.form.getErrors();
            const errorMessages = Object.values(errors).filter(Boolean) as string[];

            if (this.emergencyContactGroupError) {
                errorMessages.push(this.emergencyContactGroupError);
            }

            if (errorMessages.length > 0) {
                errorToast(this.t("validation.formHasErrorsTitle", { ns: baseNamespace }), { description: errorMessages });
            } else {
                errorToast(this.t("validation.formHasErrors", { ns: baseNamespace }));
            }
            return null;
        }

        runInAction(() => {
            this.emptyMandatoryFields = [];
        });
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
            toastId = loadingToast(loadingMessage);
            runInAction(() => {
                this.saveState = DataState.loading();
            });

            // Use different endpoint for self-registration
            if (this.isSelfRegistration) {
                const signupResponse = (await patientSignup(this.formStore.getUpsertRequest())).getOrThrow();

                // If we have a profile picture, upload it now
                if (this.profilePictureFile) {
                    try {
                        const updatedPatientDetails = (await uploadPatientProfilePicture({
                            patientId: signupResponse.patientDetails.patientId,
                            file: this.profilePictureFile,
                        })).getOrThrow();

                        signupResponse.patientDetails = updatedPatientDetails;

                        runInAction(() => {
                            this.profilePictureFile = null;
                            this.saveState = DataState.data(undefined);
                        });
                        this.onSave?.(signupResponse);
                        successToast(successMessage, { id: toastId! });
                        return signupResponse;
                    } catch (picError) {
                        // If profile picture upload fails, still consider save successful but log error
                        logger.error("Error uploading patient profile picture after self-registration", picError);
                        runInAction(() => {
                            this.profilePictureFile = null;
                            this.saveState = DataState.data(undefined);
                        });
                        this.onSave?.(signupResponse);
                        const picAppError = toAppError(picError);
                        warningToast("Registration successful, but profile picture upload failed: " + picAppError.message, { id: toastId! });
                        return signupResponse;
                    }
                }

                runInAction(() => {
                    this.saveState = DataState.data(undefined);
                });
                // For self-registration, pass the entire signup response (includes token)
                this.onSave?.(signupResponse);
                successToast(successMessage, { id: toastId! });
                return signupResponse;
            }

            const patientDetails = (await upsertPatient(this.formStore.getUpsertRequest(), this.patientId)).getOrThrow();

            // If this is a new patient (create) and we have a profile picture, upload it now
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
                    successToast(successMessage, { id: toastId! });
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
                    warningToast("Patient created, but profile picture upload failed: " + picAppError.message, { id: toastId! });
                    return patientDetails;
                }
            }

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });
            this.onSave?.(patientDetails);
            successToast(successMessage, { id: toastId! });
            return patientDetails;
        }
        catch (error) {
            const appError = toAppError(error);
            logger.error("Failed to save patient", error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, {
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

    get hasUserInput(): boolean {
        const fs = this.formStore;
        return (
            this.profilePictureFile !== null ||
            !!fs.hospitalNo.value.trim() ||
            !!fs.name.value.trim() ||
            fs.dob.value !== null ||
            !!fs.age.value.trim() ||
            !!fs.phone.value.trim() ||
            !!fs.whatsappNo.value.trim() ||
            !!fs.phoneSecondary.value.trim() ||
            !!fs.email.value.trim() ||
            !!fs.occupation.value.trim() ||
            fs.maritalStatus.value !== null ||
            fs.bloodType.value !== null ||
            !!fs.addressLine1.value.trim() ||
            !!fs.addressLine2.value.trim() ||
            !!fs.city.value.trim() ||
            !!fs.state.value.trim() ||
            !!fs.country.value.trim() ||
            !!fs.pincode.value.trim() ||
            !!fs.husbandName.value.trim() ||
            !!fs.husbandOccupation.value.trim() ||
            fs.husbandBloodType.value !== null ||
            !!fs.emergencyContactName.value.trim() ||
            fs.emergencyContactRelationship.value !== null ||
            !!fs.emergencyContactPhone.value.trim() ||
            fs.authorize.value ||
            fs.agree.value
        );
    }

    clearForm() {
        this.formStore.form.resetForm();
        runInAction(() => {
            this.profilePictureFile = null;
        });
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

    getTranscriptionPrompt(): string {
        return buildTranscriptionPrompt({
            accountCreatedBy: this.accountCreatedByOptions,
            maritalStatusOptions: this.maritalStatusOptions,
            salutationOptions: this.salutationOptions,
            bloodTypeOptions: BloodType.values.map(bt => bt.label),
            menstrualCycleOptions: MenstrualCycle.values.map(mc => mc.label),
            emergencyContactRelationships: this.emergencyContactRelationships,
            registrationModeOptions: this.registrationModeOptions,
            branchOptions: this.branchOptions.map(b => ({ name: b.name, branchId: b.branchId })),
            isSelfRegistration: this.isSelfRegistration,
            isUpdate: this.isUpdate,
        });
    }

    handleTranscriptionResult(result: TranscribeResult): void {
        const success = handlePatientTranscriptionResult(result, this.formStore);
        if (success) {
            logger.info('[PatientUpsertStore] Transcription applied successfully');
        }
    }

}