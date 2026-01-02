import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { skipDoctorProfileSetup } from "@/domain/auth/services/account-setup-service";
import type { AspectRatio } from "@/domain/common/models/apect-ratio";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { DoctorProfileUpdateReq } from "@/domain/usermgmt/models/staff-upsert-models";
import { getStaffDetailsById, updateDoctorProfile, uploadStaffDigitalSignature, uploadStaffRegistrationCertificate } from "@/domain/usermgmt/services/staffs-service";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildSpecialityValidator } from "@/domain/validation/staff-validations";
import { calculateAndFormatExperience } from "@/features/shared/utils/experience-calc";
import { authNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { errorToast, successToast, toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";

//#region Context, Hooks
export const DoctorProfileContext = createContext<DoctorProfileStore | null>(null);
export const useDoctorProfileStore = () => {
    const store = useContext(DoctorProfileContext);
    if (!store) {
        throw new Error("DoctorProfileStore not found");
    }
    return store;
}
//#endregion


export interface DoctorProfileStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}

export class DoctorProfileStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    form = new FieldsController();

    initDataState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();
    skipState: DataState<void> = DataState.init();

    // Form Fields
    qualification!: FieldState<string>;
    speciality!: FieldState<string>;
    registrationNo!: FieldState<string>;
    careerStartDate!: FieldState<Date | null>;
    yearsOfExperience!: FieldState<string>;

    certificateError: string | null = null;
    signatureError: string | null = null;

    // Media Upload States
    certificateUploadState: DataState<void> = DataState.init();
    signUploadState: DataState<void> = DataState.init();
    isRemovingCertificate = false;
    isRemovingSignature = false;

    // Staff Details
    _staffDetails: StaffDetails | null = null;

    constructor({ accountSetupStore, t }: DoctorProfileStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            submitState: observable.ref,
            skipState: observable.ref,
            certificateUploadState: observable.ref,
            signUploadState: observable.ref,
            isRemovingCertificate: observable,
            isRemovingSignature: observable,
            certificateError: observable,
            signatureError: observable,
            _staffDetails: observable.ref,
        });
        this.initFields();
        this.initFields();
    }

    //#region Lifecycle
    mount() {
        // Load initial data
        this.loadInitData();

        // Setup experience calculation when career start date changes
        reaction(
            () => this.careerStartDate.value,
            (date) => {
                if (date) {
                    const years = calculateAndFormatExperience(date);
                    this.yearsOfExperience.set(years);
                } else {
                    this.yearsOfExperience.set("");
                }
            },
            { fireImmediately: true }
        );
    }

    unmount() {
    }
    //#endregion

    //#region Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            const staffId = this.accountSetupStore.actor.userId;
            const result = await getStaffDetailsById(staffId);
            const staffDetails = result.getOrThrow();

            runInAction(() => {
                this._staffDetails = staffDetails;
                this.populateFormFields(staffDetails);
                this.initDataState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Failed to load staff details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    private populateFormFields(staffDetails: StaffDetails) {
        const doctorDetails = staffDetails.doctorDetails;
        if (!doctorDetails) {
            return;
        }

        if (doctorDetails.qualification) {
            this.qualification.set(doctorDetails.qualification);
        }
        if (doctorDetails.speciality) {
            this.speciality.set(doctorDetails.speciality);
        }
        if (doctorDetails.registrationNo) {
            this.registrationNo.set(doctorDetails.registrationNo);
        }
        if (doctorDetails.careerStartDate) {
            this.careerStartDate.set(new Date(doctorDetails.careerStartDate));
        }
    }
    //#endregion

    //#region Common Getters
    get staffDetails(): StaffDetails {
        return this._staffDetails!;
    }

    get actor() {
        return this.accountSetupStore.sessionStore.adminUser;
    }

    get policy() {
        return this.accountSetupStore.accountSetupPolicy.doctorProfileSetup!;
    }

    get certificateMaxFileSize(): number {
        return this.policy.registrationCertificateMaxFileSizeInBytes;
    }

    get certificateAllowedExtensions(): string[] {
        return this.policy.registrationCertificateAllowedExtensions;
    }

    get signMaxFileSize(): number {
        return this.policy.digitalSignatureMaxFileSizeInBytes;
    }

    get signAllowedExtensions(): string[] {
        return this.policy.digitalSignatureAllowedExtensions;
    }

    get signAspectRatio(): AspectRatio {
        return this.policy.digitalSignatureAspectRatio;
    }

    get canSkip() {
        return !this.policy.required;
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        this.qualification = this.form.field<string>("qualification", "", {
            validator: buildQualificationValidator({ label: this.t('fields.qualification.errorLabel', { ns: staffManagementNamespace }), required: () => true }),
        });
        this.speciality = this.form.field<string>("speciality", "", {
            validator: buildSpecialityValidator({ label: this.t('fields.speciality.errorLabel', { ns: staffManagementNamespace }), required: () => true }),
        });
        this.registrationNo = this.form.field<string>("registrationNo", "", {
            validator: buildRegistrationNoValidator({ label: this.t('fields.registrationNumber.errorLabel', { ns: staffManagementNamespace }), required: () => true }),
        });
        this.careerStartDate = this.form.field<Date | null>("careerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator({
                label: this.t('fields.careerStartDate.errorLabel', { ns: staffManagementNamespace }),
                isUpdate: false,
                previousDate: null,
                required: () => true
            }),
        });
        this.yearsOfExperience = this.form.field<string>("yearsOfExperience", "", {});
        this.yearsOfExperience.setDisabled(true);
    }
    //#endregion


    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const result = (await getStaffDetailsById(this.actor.userId)).getOrThrow();
            runInAction(() => {
                this._staffDetails = result;
                this.initDataState = DataState.data(undefined);
            });
            this.populateFormDataOnLoadStaffDetails();
        }
        catch (error) {
            logger.error("Failed to load init data", error);
            const appError = toAppError(error);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion


    //#region Populate Form Data on Load Staff Details
    private populateFormDataOnLoadStaffDetails() {
        const staffDetails = this.staffDetails;
        if (!staffDetails) return;
        const doctorDetails = staffDetails.doctorDetails;
        if (!doctorDetails) return;
        if (doctorDetails.qualification) this.qualification.set(doctorDetails.qualification);
        if (doctorDetails.speciality) this.speciality.set(doctorDetails.speciality);
        if (doctorDetails.registrationNo) this.registrationNo.set(doctorDetails.registrationNo);
        if (doctorDetails.careerStartDate) this.careerStartDate.set(doctorDetails.careerStartDate);
    }
    //#endregion




    //#region Media Upload Handlers
    async handleRegistrationCertificateSelect(file: File | null) {
        const isRemoving = file === null;
        try {
            runInAction(() => {
                this.isRemovingCertificate = isRemoving;
                this.certificateUploadState = DataState.loading();
            });
            const result = (await uploadStaffRegistrationCertificate(this.actor.userId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = result;
                this.certificateUploadState = DataState.data(undefined);
                this.certificateError = null;
                this.isRemovingCertificate = false;
            });
            toast.success(this.t('messages.certUploadSucess', { ns: staffManagementNamespace }));
        }
        catch (error) {
            logger.error("Registration certificate upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => {
                this.certificateUploadState = DataState.error(appErr);
                this.isRemovingCertificate = false;
            });
            toast.error(appErr.message, { description: appErr.description });
        }
    }
    //#endregion

    //#region Signature Upload
    async handleDigitalSignatureSelect(file: File | null) {
        const isRemoving = file === null;
        try {
            runInAction(() => {
                this.isRemovingSignature = isRemoving;
                this.signUploadState = DataState.loading();
            });
            const result = (await uploadStaffDigitalSignature(this.actor.userId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = result;
                this.signUploadState = DataState.data(undefined);
                this.signatureError = null;
                this.isRemovingSignature = false;
            });
            toast.success(this.t('messages.signUploadSucess', { ns: staffManagementNamespace }));
        }
        catch (error) {
            logger.error("Digital signature upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => {
                this.signUploadState = DataState.error(appErr);
                this.isRemovingSignature = false;
            });
            toast.error(appErr.message, { description: appErr.description });
        }
    }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        // Validate standard form fields
        const formValid = this.form.validateForm();

        // Validate documents
        let documentsValid = true;
        const certificateUrl = this.staffDetails?.doctorDetails?.registrationCertificateUrl;
        const signatureUrl = this.staffDetails?.doctorDetails?.digitalSignatureUrl;

        if (!certificateUrl) {
            this.certificateError = this.t("fields.registrationCertificate.requiredError", { ns: staffManagementNamespace });
            documentsValid = false;
        } else {
            this.certificateError = null;
        }

        if (!signatureUrl) {
            this.signatureError = this.t("fields.digitalSignature.requiredError", { ns: staffManagementNamespace });
            documentsValid = false;
        } else {
            this.signatureError = null;
        }

        return formValid && documentsValid;
    }
    //#endregion

    //#region Submit
    async submitForm(): Promise<void> {
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }
        try {
            runInAction(() => this.submitState = DataState.loading());
            const request: DoctorProfileUpdateReq = {
                qualification: this.qualification.value,
                speciality: this.speciality.value,
                registrationNo: this.registrationNo.value,
                careerStartDate: this.careerStartDate.value!,
            };
            const result = (await updateDoctorProfile(this.staffDetails.staffId, request)).getOrThrow();
            runInAction(() => this.submitState = DataState.data(undefined));
            successToast(this.t("messages.profileUpdated", { ns: authNamespace }));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
        }
        catch (error) {
            logger.error("Error submitting doctor profile:", error);
            const appError = toAppError(error);
            runInAction(() => this.submitState = DataState.error(appError));
            errorToast(appError.message, { description: appError.description });
        }
    }
    //#endregion

    //#region Skip
    async skipProfileSetup() {
        try {
            runInAction(() => this.skipState = DataState.loading());
            const res = (await skipDoctorProfileSetup());
            if (res.isError()) {
                throw res.error;
            }
            runInAction(() => this.skipState = DataState.data(undefined));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error skipping doctor profile:", error);
            const appError = toAppError(error);
            runInAction(() => this.skipState = DataState.error(appError));
            errorToast(appError.message, { description: appError.description });
        }
    }
    //#endregion
}
