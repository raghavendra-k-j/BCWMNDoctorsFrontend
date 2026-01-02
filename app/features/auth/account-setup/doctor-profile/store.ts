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
import type { IReactionDisposer } from "mobx";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";

//#region Context, Hooks
export const DoctorProfileContext = createContext<DoctorProfileStore | null>(null);
export const useDoctorProfileStore = () => {
    const store = useContext(DoctorProfileContext);
    if (!store) {
        throw new Error("useDoctorProfileStore must be used within a DoctorProfileContext.Provider");
    }
    return store;
}
//#endregion


export interface DoctorProfileStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}

//#region Store
export class DoctorProfileStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    form = new FieldsController();

    initDataState: DataState<void> = DataState.init();
    isSubmitting: boolean = false;
    isSkipping: boolean = false;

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

    // Disposers for mobx
    private _disposers: IReactionDisposer[] = [];

    //#region Constructor
    constructor({ accountSetupStore, t }: DoctorProfileStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            isSubmitting: observable,
            isSkipping: observable,

            certificateUploadState: observable.ref,
            signUploadState: observable.ref,
            isRemovingCertificate: observable,
            isRemovingSignature: observable,
            certificateError: observable,
            signatureError: observable,

            _staffDetails: observable.ref,
        });
        this.initFields();
    }
    //#endregion

    //#region Lifecycle
    mount() {
        // Load initial data
        if (this.initDataState.isInit) this.loadInitData();

        // Setup experience calculation when career start date changes
        this._disposers.push(
            reaction(
                () => this.careerStartDate.value,
                (date) => this.yearsOfExperience.set(date ? calculateAndFormatExperience(date) : ""),
                { fireImmediately: true }
            )
        );
    }

    unmount() {
        this._disposers.forEach(dispose => dispose());
        this._disposers = [];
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

    get certificateRequired(): boolean {
        return this.policy.registrationCertificateRequired;
    }

    get signatureRequired(): boolean {
        return this.policy.digitalSignatureRequired;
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

    //#region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const staffDetails = (await getStaffDetailsById(this.actor.userId)).getOrThrow();
            runInAction(() => {
                this._staffDetails = staffDetails;
                this.populateFormFields(staffDetails);
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to load staff details", error);
            const appError = toAppError(error);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion

    //#region Form Population
    private populateFormFields(staffDetails: StaffDetails) {
        const doctorDetails = staffDetails.doctorDetails!;
        if (doctorDetails.qualification) this.qualification.set(doctorDetails.qualification);
        if (doctorDetails.speciality) this.speciality.set(doctorDetails.speciality);
        if (doctorDetails.registrationNo) this.registrationNo.set(doctorDetails.registrationNo);
        if (doctorDetails.careerStartDate) this.careerStartDate.set(new Date(doctorDetails.careerStartDate));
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
            successToast(isRemoving
                ? this.t('messages.certRemoveSuccess', { ns: staffManagementNamespace })
                : this.t('messages.certUploadSucess', { ns: staffManagementNamespace })
            );
        }
        catch (error) {
            logger.error("Registration certificate upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => {
                this.certificateUploadState = DataState.error(appErr);
                this.isRemovingCertificate = false;
            });
            errorToast(appErr.message, { description: appErr.description });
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
            successToast(isRemoving
                ? this.t('messages.signRemoveSuccess', { ns: staffManagementNamespace })
                : this.t('messages.signUploadSucess', { ns: staffManagementNamespace })
            );
        }
        catch (error) {
            logger.error("Digital signature upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => {
                this.signUploadState = DataState.error(appErr);
                this.isRemovingSignature = false;
            });
            errorToast(appErr.message, { description: appErr.description });
        }
    }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        // Validate standard form fields
        const formValid = this.form.validateForm();

        // Validate documents only if required
        let documentsValid = true;
        const certificateUrl = this.staffDetails?.doctorDetails?.registrationCertificateUrl;
        const signatureUrl = this.staffDetails?.doctorDetails?.digitalSignatureUrl;

        if (this.certificateRequired && !certificateUrl) {
            runInAction(() => this.certificateError = this.t("fields.registrationCertificate.requiredError", { ns: staffManagementNamespace }));
            documentsValid = false;
        } else {
            runInAction(() => this.certificateError = null);
        }

        if (this.signatureRequired && !signatureUrl) {
            runInAction(() => this.signatureError = this.t("fields.digitalSignature.requiredError", { ns: staffManagementNamespace }));
            documentsValid = false;
        } else {
            runInAction(() => this.signatureError = null);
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
            runInAction(() => this.isSubmitting = true);
            const request: DoctorProfileUpdateReq = {
                qualification: this.qualification.value,
                speciality: this.speciality.value,
                registrationNo: this.registrationNo.value,
                careerStartDate: this.careerStartDate.value!,
            };
            const result = (await updateDoctorProfile(this.staffDetails.staffId, request)).getOrThrow();
            successToast(this.t("doctorProfile.messageSaveSuccess", { ns: authNamespace }));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error submitting doctor profile:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSubmitting = false);
        }
    }
    //#endregion

    //#region Skip
    async skipProfileSetup() {
        try {
            runInAction(() => this.isSkipping = true);
            const res = (await skipDoctorProfileSetup());
            if (res.isError()) {
                throw res.error;
            }
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error skipping doctor profile:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSkipping = false);
        }
    }
    //#endregion
}
