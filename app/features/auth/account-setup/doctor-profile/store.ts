import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { DoctorProfileUpdateReq } from "@/domain/usermgmt/models/staff-upsert-models";
import { getStaffDetailsById, updateDoctorProfile, uploadStaffDigitalSignature, uploadStaffRegistrationCertificate } from "@/domain/usermgmt/services/staffs-service";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildSpecialityValidator } from "@/domain/validation/staff-validations";
import { calculateExperience } from "@/features/shared/utils/expirence-calc";
import { baseNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { errorToast, successToast, toast, type ToastId } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, reaction, runInAction } from "mobx";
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

    // Form Fields
    qualification!: FieldState<string>;
    speciality!: FieldState<string>;
    registrationNo!: FieldState<string>;
    careerStartDate!: FieldState<Date | null>;
    yearsOfExperience!: FieldState<string>;

    // Media Upload States
    isUploadingCertificate: boolean = false;
    isUploadingSignature: boolean = false;
    isSubmitting: boolean = false;

    // Staff Details
    private _staffDetails: StaffDetails | null = null;

    constructor({ accountSetupStore, t }: DoctorProfileStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable<DoctorProfileStore, '_staffDetails'>(this, {
            initDataState: observable.ref,
            isSubmitting: observable,
            isUploadingCertificate: observable,
            isUploadingSignature: observable,
            _staffDetails: observable.ref,
            certificateErrorMessage: computed,
            signatureErrorMessage: computed,
        });
        this.initFields();
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
        reaction(
            () => this.careerStartDate.value,
            (date) => this.yearsOfExperience.set(date ? calculateExperience(date) : ""),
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
    get policy() {
        return this.accountSetupStore.accountSetupPolicy.doctorProfileSetup!;
    }

    get staffDetails(): StaffDetails {
        return this._staffDetails!;
    }

    get certificateErrorMessage(): string | null {
        if (!this.policy.registrationCertificateRequired) {
            return null;
        }
        const url = this._staffDetails?.doctorDetails?.registrationCertificateUrl;
        if (!url) {
            return this.t('fields.registrationCertificate.required', { ns: staffManagementNamespace });
        }
        return null;
    }

    get signatureErrorMessage(): string | null {
        if (!this.policy.digitalSignatureRequired) {
            return null;
        }
        const url = this._staffDetails?.doctorDetails?.digitalSignatureUrl;
        if (!url) {
            return this.t('fields.digitalSignature.required', { ns: staffManagementNamespace });
        }
        return null;
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        this.qualification = this.form.field<string>("qualification", "", {
            validator: buildQualificationValidator({ label: this.t('fields.qualification.label', { ns: staffManagementNamespace }) }),
        });

        this.speciality = this.form.field<string>("speciality", "", {
            validator: buildSpecialityValidator({ label: this.t('fields.speciality.label', { ns: staffManagementNamespace }) }),
        });

        this.registrationNo = this.form.field<string>("registrationNo", "", {
            validator: buildRegistrationNoValidator({ label: this.t('fields.registrationNumber.label', { ns: staffManagementNamespace }) }),
        });

        this.careerStartDate = this.form.field<Date | null>("careerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator({
                label: this.t('fields.careerStart.label', { ns: staffManagementNamespace }),
                isUpdate: false,
                previousDate: null
            }),
        });

        this.yearsOfExperience = this.form.field<string>("yearsOfExperience", "", {});
        this.yearsOfExperience.setDisabled(true);
    }
    //#endregion

    //#region Certificate Upload
    async handleRegistrationCertificateSelect(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            runInAction(() => this.isUploadingCertificate = true);
            toastId = toast.loading(this.t('fields.registrationCertificate.uploadInProgress', { ns: staffManagementNamespace }));
            const result = (await uploadStaffRegistrationCertificate(this.accountSetupStore.actor.userId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = result;
            });
            toast.success(this.t('fields.registrationCertificate.uploadSuccess', { ns: staffManagementNamespace }), { id: toastId });
        } catch (error) {
            logger.error("Registration certificate upload failed", error);
            const appErr = toAppError(error);
            toast.error(appErr.message, { description: appErr.description, id: toastId });
        }
        finally {
            runInAction(() => this.isUploadingCertificate = false);
        }
    }
    //#endregion

    //#region Signature Upload
    async handleDigitalSignatureSelect(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            runInAction(() => this.isUploadingSignature = true);
            toastId = toast.loading(this.t('fields.digitalSignature.uploadInProgress', { ns: staffManagementNamespace }));
            const result = (await uploadStaffDigitalSignature(this.accountSetupStore.actor.userId, file)).getOrThrow();
            runInAction(() => {
                this._staffDetails = result;
            });
            toast.success(this.t('fields.digitalSignature.uploadSuccess', { ns: staffManagementNamespace }), { id: toastId });
        } catch (error) {
            logger.error("Digital signature upload failed", error);
            const appErr = toAppError(error);
            toast.error(appErr.message, { description: appErr.description, id: toastId });
        }
        finally {
            runInAction(() => this.isUploadingSignature = false);
        }
    }
    //#endregion

    //#region Validation
    validateSubmit(): boolean {
        // Validate form fields
        if (!this.form.validateForm()) {
            return false;
        }

        // Validate required uploads
        if (this.certificateErrorMessage || this.signatureErrorMessage) {
            return false;
        }

        return true;
    }
    //#endregion

    //#region Submit
    async submitProfile(): Promise<void> {
        if (!this.validateSubmit()) {
            errorToast(this.t("validation.formHasErrors", { ns: baseNamespace }));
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
            const res = (await updateDoctorProfile(this.accountSetupStore.actor.userId, request)).getOrThrow();
            successToast(this.t("messages.professionalDetailsSaveSuccess", { ns: staffManagementNamespace }));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error submitting doctor profile:", error);
            const appError = toAppError(error);
            toast.error(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSubmitting = false);
        }
    }
    //#endregion
}
