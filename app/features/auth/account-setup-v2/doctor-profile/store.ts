import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { formatLocalDateIso } from "@/core/utils/date-fmt";
import {
    DOCTOR_QUALIFICATION_MIN_LENGTH,
    DOCTOR_QUALIFICATION_MAX_LENGTH,
    DOCTOR_SPECIALITY_MIN_LENGTH,
    DOCTOR_SPECIALITY_MAX_LENGTH,
    DOCTOR_REGISTRATION_NO_MIN_LENGTH,
    DOCTOR_REGISTRATION_NO_MAX_LENGTH,
} from "@/domain/common/const/staff-const";
import type { DoctorProfilePrefillRes } from "@/domain/auth/models/account-setup-models";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildSpecialityValidator } from "@/domain/validation/staff-validations";
import { calculateAndFormatExperience } from "@/features/shared/utils/experience-calc";
import { authNamespace, staffManagementNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import type { IReactionDisposer } from "mobx";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { getDoctorProfilePrefill, setupDoctorProfile } from "@/domain/auth/services/auth-service";

//#region Context, Hooks
export const DoctorProfileContext = createContext<DoctorProfileStore | null>(null);
export const useDoctorProfileStore = () => {
    const store = useContext(DoctorProfileContext);
    if (!store) {
        throw new Error("useDoctorProfileStore must be used within a DoctorProfileContext.Provider");
    }
    return store;
};
//#endregion

//#region Store Props
export interface DoctorProfileStoreProps {
    accountSetupV2Store: import("../store").AccountSetupV2Store;
    t: TFunction;
}
//#endregion

//#region Store
export class DoctorProfileStore {
    accountSetupV2Store: import("../store").AccountSetupV2Store;
    t: TFunction;

    form = new FieldsController();
    isSubmitting: boolean = false;

    // Init data loading state
    initDataLoadState: DataState<void> = DataState.init();
    prefillMetadata: DoctorProfilePrefillRes | null = null;

    // Form Fields
    qualification!: FieldState<string>;
    speciality!: FieldState<string>;
    registrationNo!: FieldState<string>;
    careerStartDate!: FieldState<Date | null>;
    yearsOfExperience!: FieldState<string>;

    // File Storage (stored until submission)
    registrationCertificateFile: File | null = null;
    digitalSignatureFile: File | null = null;

    // Existing file URLs from DoctorEntity (for pre-populated documents)
    existingCertificateUrl: string | null = null;
    existingSignatureUrl: string | null = null;

    // File Errors
    certificateError: string | null = null;
    signatureError: string | null = null;

    // Disposers for mobx
    private _disposers: IReactionDisposer[] = [];

    //#region Constructor
    constructor({ accountSetupV2Store, t }: DoctorProfileStoreProps) {
        this.accountSetupV2Store = accountSetupV2Store;
        this.t = t;
        makeObservable(this, {
            isSubmitting: observable,
            initDataLoadState: observable.ref,
            prefillMetadata: observable.ref,
            registrationCertificateFile: observable,
            digitalSignatureFile: observable,
            existingCertificateUrl: observable,
            existingSignatureUrl: observable,
            certificateError: observable,
            signatureError: observable,
        });
        this.initFields();
    }
    //#endregion

    //#region Getters
    get accountSetupId() {
        return this.accountSetupV2Store.accountSetupId;
    }

    get certificateMaxFileSize(): number {
        return this.prefillMetadata?.registrationCertificateMaxFileSizeInBytes ?? 0;
    }

    get certificateAllowedExtensions(): string[] {
        return normalizeExtensions(this.prefillMetadata?.registrationCertificateAllowedExtensions);
    }

    get signMaxFileSize(): number {
        return this.prefillMetadata?.digitalSignatureMaxFileSizeInBytes ?? 0;
    }

    get signAllowedExtensions(): string[] {
        return normalizeExtensions(this.prefillMetadata?.digitalSignatureAllowedExtensions);
    }

    get signAspectRatio() {
        return this.prefillMetadata?.digitalSignatureAspectRatio ?? { width: 3, height: 1 };
    }

    get qualificationMaxLength(): number {
        return this.prefillMetadata?.qualificationMaxLength ?? DOCTOR_QUALIFICATION_MAX_LENGTH;
    }

    get specialityMaxLength(): number {
        return this.prefillMetadata?.specialityMaxLength ?? DOCTOR_SPECIALITY_MAX_LENGTH;
    }

    get registrationNoMaxLength(): number {
        return this.prefillMetadata?.registrationNoMaxLength ?? DOCTOR_REGISTRATION_NO_MAX_LENGTH;
    }
    //#endregion

    //#region Lifecycle
    mount() {
        // Load existing doctor profile data for pre-fill
        this.loadInitData();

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

    //#region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => this.initDataLoadState = DataState.loading());
            const result = await getDoctorProfilePrefill(this.accountSetupId);
            if (result.isError()) throw result.getError();
            const prefill = result.getData();
            runInAction(() => {
                this.prefillMetadata = prefill;
                if (prefill.qualification) this.qualification.set(prefill.qualification);
                if (prefill.speciality) this.speciality.set(prefill.speciality);
                if (prefill.registrationNo) this.registrationNo.set(prefill.registrationNo);
                if (prefill.careerStartDate) this.careerStartDate.set(new Date(prefill.careerStartDate));
                this.existingCertificateUrl = prefill.registrationCertificateUrl;
                this.existingSignatureUrl = prefill.digitalSignatureUrl;
                this.initDataLoadState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error("Failed to load doctor profile prefill", error);
            const appError = toAppError(error);
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            runInAction(() => this.initDataLoadState = DataState.error(appError));
        }
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        this.qualification = this.form.field<string>("qualification", "", {
            validator: buildQualificationValidator({
                label: this.t('fields.qualification.errorLabel', { ns: staffManagementNamespace }),
                required: () => true,
                minLength: DOCTOR_QUALIFICATION_MIN_LENGTH,
                maxLength: DOCTOR_QUALIFICATION_MAX_LENGTH,
            }),
        });
        this.speciality = this.form.field<string>("speciality", "", {
            validator: buildSpecialityValidator({
                label: this.t('fields.speciality.errorLabel', { ns: staffManagementNamespace }),
                required: () => true,
                minLength: DOCTOR_SPECIALITY_MIN_LENGTH,
                maxLength: DOCTOR_SPECIALITY_MAX_LENGTH,
            }),
        });
        this.registrationNo = this.form.field<string>("registrationNo", "", {
            validator: buildRegistrationNoValidator({
                label: this.t('fields.registrationNumber.errorLabel', { ns: staffManagementNamespace }),
                required: () => true,
                minLength: DOCTOR_REGISTRATION_NO_MIN_LENGTH,
                maxLength: DOCTOR_REGISTRATION_NO_MAX_LENGTH,
            }),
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

    //#region File Handlers
    handleRegistrationCertificateSelect(file: File | null) {
        runInAction(() => {
            this.registrationCertificateFile = file;
            this.certificateError = null;
        });
    }

    handleDigitalSignatureSelect(file: File | null) {
        runInAction(() => {
            this.digitalSignatureFile = file;
            this.signatureError = null;
        });
    }

    removeExistingCertificate() {
        runInAction(() => {
            this.existingCertificateUrl = null;
            this.certificateError = null;
        });
    }

    removeExistingSignature() {
        runInAction(() => {
            this.existingSignatureUrl = null;
            this.signatureError = null;
        });
    }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        const formValid = this.form.validateForm();

        // Validate files are present (either newly selected or already existing)
        let filesValid = true;

        if (!this.registrationCertificateFile && !this.existingCertificateUrl) {
            runInAction(() => this.certificateError = this.t("fields.registrationCertificate.requiredError", { ns: staffManagementNamespace }));
            filesValid = false;
        } else {
            runInAction(() => this.certificateError = null);
        }

        if (!this.digitalSignatureFile && !this.existingSignatureUrl) {
            runInAction(() => this.signatureError = this.t("fields.digitalSignature.requiredError", { ns: staffManagementNamespace }));
            filesValid = false;
        } else {
            runInAction(() => this.signatureError = null);
        }

        return formValid && filesValid;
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

            // Build request object — files are optional (null if keeping existing)
            const request = {
                qualification: this.qualification.value.trim(),
                speciality: this.speciality.value.trim(),
                registrationNo: this.registrationNo.value.trim(),
                careerStartDate: formatLocalDateIso(this.careerStartDate.value!),
                registrationCertificate: this.registrationCertificateFile,
                digitalSignature: this.digitalSignatureFile,
            };

            const result = await setupDoctorProfile(this.accountSetupId, request);

            if (result.isError()) {
                throw result.getError();
            }

            successToast(this.t("doctorProfile.messageSaveSuccess", { ns: authNamespace }));
            this.accountSetupV2Store.updateState(result.getData());
        }
        catch (error) {
            logger.error("Error submitting doctor profile:", error);
            const appError = toAppError(error);
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSubmitting = false);
        }
    }
    //#endregion
}
//#endregion

function normalizeExtensions(extensions?: string[] | null): string[] {
    if (!extensions || extensions.length === 0) {
        return [];
    }

    return extensions.map((extension) => {
        const normalized = extension.trim().toLowerCase();
        return normalized.startsWith(".") ? normalized : `.${normalized}`;
    });
}
