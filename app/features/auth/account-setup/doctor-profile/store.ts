import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { MEDICAL_CERT_MAX_SIZE, SIGNATURE_MAX_SIZE } from "@/domain/common/const/staff-const";
import type { StaffDetails } from "@/domain/usermgmt/models/staff-details";
import type { DoctorProfileUpdateReq } from "@/domain/usermgmt/models/staff-upsert-models";
import { updateDoctorProfile, uploadStaffDigitalSignature, uploadStaffRegistrationCertificate } from "@/domain/usermgmt/services/staffs-service";
import { buildCareerStartDateValidator, buildQualificationValidator, buildRegistrationNoValidator, buildSpecialityValidator } from "@/domain/validation/staff-validations";
import { successToast, toast, type ToastId } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, reaction, runInAction } from "mobx";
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
    submitState: DataState<void> = DataState.init();

    // Form Fields
    qualification!: FieldState<string>;
    speciality!: FieldState<string>;
    registrationNo!: FieldState<string>;
    careerStartDate!: FieldState<Date | null>;
    yearsOfExperience!: FieldState<string>;

    // Media Upload States
    registrationCertificateUploadState: DataState<void> = DataState.init();
    digitalSignatureUploadState: DataState<void> = DataState.init();

    // Staff Details (for tracking uploaded files)
    _staffDetails: StaffDetails | null = null;

    constructor({ accountSetupStore, t }: DoctorProfileStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        this.initFields();

        makeObservable(this, {
            submitState: observable.ref,
            registrationCertificateUploadState: observable.ref,
            digitalSignatureUploadState: observable.ref,
            _staffDetails: observable.ref,
            setSubmitState: action,
        });
    }

    //#region Lifecycle
    mount() {
        // Setup experience calculation when career start date changes
        reaction(
            () => this.careerStartDate.value,
            (date) => {
                if (date) {
                    const years = this.calculateExperience(date);
                    this.yearsOfExperience.set(years);
                } else {
                    this.yearsOfExperience.set("");
                }
            },
            { fireImmediately: true }
        );
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Common Getters
    get staffId(): string {
        return this.accountSetupStore.sessionStore.adminUser.staffId;
    }

    get staffDetails(): StaffDetails | null {
        return this._staffDetails;
    }

    get isSubmitting(): boolean {
        return this.submitState.isLoading;
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        this.qualification = this.form.field<string>("qualification", "", {
            validator: buildQualificationValidator({ label: this.t('doctorProfile.fields.qualification.label', { ns: 'auth' }) }),
        });

        this.speciality = this.form.field<string>("speciality", "", {
            validator: buildSpecialityValidator({ label: this.t('doctorProfile.fields.speciality.label', { ns: 'auth' }) }),
        });

        this.registrationNo = this.form.field<string>("registrationNo", "", {
            validator: buildRegistrationNoValidator({ label: this.t('doctorProfile.fields.registrationNumber.label', { ns: 'auth' }) }),
        });

        this.careerStartDate = this.form.field<Date | null>("careerStartDate", null as Date | null, {
            validator: buildCareerStartDateValidator({
                label: this.t('doctorProfile.fields.careerStart.label', { ns: 'auth' }),
                isUpdate: false,
                previousDate: null
            }),
        });

        this.yearsOfExperience = this.form.field<string>("yearsOfExperience", "", {});
        this.yearsOfExperience.setDisabled(true);
    }
    //#endregion

    //#region Calculate Experience
    private calculateExperience(startDate: Date): string {
        const today = new Date();
        const start = new Date(startDate);
        let years = today.getFullYear() - start.getFullYear();
        const monthDiff = today.getMonth() - start.getMonth();

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < start.getDate())) {
            years--;
        }

        if (years < 0) years = 0;

        return years === 1
            ? this.t('doctorProfile.fields.experience.unit_year', { count: years, ns: 'auth' })
            : this.t('doctorProfile.fields.experience.unit_year_other', { count: years, ns: 'auth' });
    }
    //#endregion

    //#region Media Upload Handlers
    async handleRegistrationCertificateSelect(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            toastId = toast.loading(this.t('doctorProfile.media.certificate.loading', { ns: 'auth', defaultValue: 'Uploading certificate...' }));
            runInAction(() => this.registrationCertificateUploadState = DataState.loading());

            const result = await uploadStaffRegistrationCertificate(this.staffId, file);

            if (result.isError()) {
                runInAction(() => this.registrationCertificateUploadState = DataState.error(result.error!));
                toast.error(result.error!.message, { id: toastId });
                return;
            }

            runInAction(() => {
                this._staffDetails = result.data!;
                this.registrationCertificateUploadState = DataState.data(undefined);
            });
            toast.success(this.t('doctorProfile.media.certificate.success', { ns: 'auth', defaultValue: 'Certificate uploaded!' }), { id: toastId });
        } catch (error) {
            logger.error("Registration certificate upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => this.registrationCertificateUploadState = DataState.error(appErr));
            toast.error(appErr.message, { id: toastId });
        }
    }

    async handleDigitalSignatureSelect(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            toastId = toast.loading(this.t('doctorProfile.media.signature.loading', { ns: 'auth', defaultValue: 'Uploading signature...' }));
            runInAction(() => this.digitalSignatureUploadState = DataState.loading());

            const result = await uploadStaffDigitalSignature(this.staffId, file);

            if (result.isError()) {
                runInAction(() => this.digitalSignatureUploadState = DataState.error(result.error!));
                toast.error(result.error!.message, { id: toastId });
                return;
            }

            runInAction(() => {
                this._staffDetails = result.data!;
                this.digitalSignatureUploadState = DataState.data(undefined);
            });
            toast.success(this.t('doctorProfile.media.signature.success', { ns: 'auth', defaultValue: 'Signature uploaded!' }), { id: toastId });
        } catch (error) {
            logger.error("Digital signature upload failed", error);
            const appErr = toAppError(error);
            runInAction(() => this.digitalSignatureUploadState = DataState.error(appErr));
            toast.error(appErr.message, { id: toastId });
        }
    }

    get registrationCertificateMaxFileSize(): number { return MEDICAL_CERT_MAX_SIZE; }
    get digitalSignatureMaxFileSize(): number { return SIGNATURE_MAX_SIZE; }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        return this.form.validateForm();
    }
    //#endregion

    //#region Submit
    setSubmitState(state: DataState<void>) {
        this.submitState = state;
    }

    async submitProfile(): Promise<void> {
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            const request: DoctorProfileUpdateReq = {
                qualification: this.qualification.value,
                speciality: this.speciality.value,
                registrationNo: this.registrationNo.value,
                careerStartDate: this.careerStartDate.value!,
            };

            const result = await updateDoctorProfile(this.staffId, request);

            if (result.isError()) {
                runInAction(() => {
                    this.submitState = DataState.error(result.error!);
                });
                return;
            }

            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });

            // Show success message
            successToast(this.t("messages.profileUpdated", { ns: 'auth', defaultValue: 'Profile updated successfully!' }));

            // Reload init data to refresh the account setup status
            await this.accountSetupStore.loadInitData();

        } catch (error) {
            logger.error("Error submitting doctor profile:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
        }
    }
    //#endregion
}
