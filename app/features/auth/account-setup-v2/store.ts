import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import type { AccountSetupState } from "@/domain/auth/models/account-setup-state";
import type {
    InitiateAccountSetupReq,
    InitiateAccountSetupVerificationReq,
    ResendAccountSetupOtpReq,
    VerifyAccountSetupOtpReq,
    SkipAccountSetupVerificationReq,
    SetAccountSetupPasswordReq,
    SetupDoctorProfileReq,
} from "@/domain/auth/models/account-setup-models";
import {
    initiateAccountSetup,
    initiateAccountSetupVerification,
    resendAccountSetupOtp,
    verifyAccountSetupOtp,
    skipAccountSetupVerification,
    setAccountSetupPassword,
    setupDoctorProfile,
    getAccountSetupState,
} from "@/domain/auth/services/auth-service";
import { UserType } from "@/domain/common/models/user-type";
import type { VerificationMode } from "@/domain/common/models/verification-mode";
import type { OtpDeliveryChannel } from "@/domain/common/models/otp-delivery-channel";
import {
    buildOtpValidator,
    buildNewPasswordValidator,
    buildConfirmPasswordValidator,
    buildStringValidator,
    buildDateNotInFutureValidator,
} from "@/domain/validation/common-validations";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";


//#region Store Props
export interface AccountSetupV2StoreProps {
    navigate: NavigateFunction;
    t: TFunction;
    accountSetupId: string;
}
//#endregion


//#region Store
export class AccountSetupV2Store {
    navigate: NavigateFunction;
    t: TFunction;
    readonly accountSetupId: string;
    readonly userType: UserType;
    readonly identifier: string;

    // State
    initState: DataState<AccountSetupState> = DataState.init();
    accountSetupState: AccountSetupState | null = null;

    // Loading states
    isInitiatingVerification = false;
    isResendingOtp = false;
    isVerifyingOtp = false;
    isSkippingVerification = false;
    isSettingPassword = false;
    isSubmittingDoctorProfile = false;

    // Forms
    verificationForm = new FieldsController();
    passwordForm = new FieldsController();
    doctorProfileForm = new FieldsController();

    // Verification fields
    otpField!: FieldState<string>;

    // Password fields
    newPasswordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;

    // Doctor Profile fields
    qualificationField!: FieldState<string>;
    specialityField!: FieldState<string>;
    registrationNoField!: FieldState<string>;
    careerStartDateField!: FieldState<Date | null>;
    registrationCertificateFile: File | null = null;
    digitalSignatureFile: File | null = null;


    constructor({ navigate, t, accountSetupId }: AccountSetupV2StoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.accountSetupId = accountSetupId;
        this.userType = UserType.PATIENT; // Will be updated from state
        this.identifier = ""; // Will be updated from state

        makeObservable(this, {
            initState: observable.ref,
            accountSetupState: observable.ref,
            isInitiatingVerification: observable,
            isResendingOtp: observable,
            isVerifyingOtp: observable,
            isSkippingVerification: observable,
            isSettingPassword: observable,
            isSubmittingDoctorProfile: observable,
            registrationCertificateFile: observable.ref,
            digitalSignatureFile: observable.ref,
            currentStep: computed,
            verificationStepState: computed,
            isVerificationStep: computed,
            isPasswordStep: computed,
            isDoctorProfileStep: computed,
            isCompletedStep: computed,
            canSkipVerification: computed,
            maskedIdentifier: computed,
            otpExpiryMinutes: computed,
            nextResendAt: computed,
        });

        this.initVerificationFields();
        this.initPasswordFields();
        this.initDoctorProfileFields();
    }

    //#region Computed Properties
    get currentStep(): AccountSetupStep | null {
        return this.accountSetupState?.currentStep ?? null;
    }

    get userType(): UserType {
        const userTypeValue = this.accountSetupState?.userType;
        return userTypeValue ? UserType.requireFromValue(userTypeValue) : UserType.PATIENT;
    }

    get identifier(): string {
        return this.accountSetupState?.identifier ?? "";
    }

    get verificationStepState() {
        return this.accountSetupState?.verificationStepState ?? null;
    }

    get isVerificationStep(): boolean {
        return this.currentStep === AccountSetupStep.PRIMARY_VERIFICATION
            || this.currentStep === AccountSetupStep.SECONDARY_VERIFICATION;
    }

    get isPasswordStep(): boolean {
        return this.currentStep === AccountSetupStep.PASSWORD_SETUP;
    }

    get isDoctorProfileStep(): boolean {
        return this.currentStep === AccountSetupStep.DOCTOR_PROFILE_SETUP;
    }

    get isCompletedStep(): boolean {
        return this.currentStep === AccountSetupStep.COMPLETED;
    }

    get canSkipVerification(): boolean {
        return this.verificationStepState?.mustVerify === false;
    }

    get maskedIdentifier(): string | null {
        return this.verificationStepState?.maskedIdentifier ?? null;
    }

    get otpExpiryMinutes(): number | null {
        return this.verificationStepState?.otpSessionData?.expiryMinutes ?? null;
    }

    get nextResendAt(): Date | null {
        return this.verificationStepState?.otpSessionData?.nextResendAt ?? null;
    }

    get verificationMode(): VerificationMode | null {
        return this.verificationStepState?.verificationMode ?? null;
    }

    get hasOtpSession(): boolean {
        return !!this.verificationStepState?.otpSessionData;
    }
    //#endregion


    //#region Lifecycle
    mount() {
        if (this.initState.isInit) {
            this.fetchState();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion


    //#region Init Fields
    private initVerificationFields() {
        this.otpField = this.verificationForm.field<string>("otp", "", {
            validator: buildOtpValidator({ label: "Verification code", length: 6 }),
        });
    }

    private initPasswordFields() {
        this.newPasswordField = this.passwordForm.field<string>("newPassword", "", {
            validator: buildNewPasswordValidator({ t: this.t }),
        });
        this.confirmPasswordField = this.passwordForm.field<string>("confirmPassword", "", {
            validator: buildConfirmPasswordValidator({
                t: this.t,
                getNewPassword: () => this.newPasswordField.value,
            }),
        });
    }

    private initDoctorProfileFields() {
        this.qualificationField = this.doctorProfileForm.field<string>("qualification", "", {
            validator: buildStringValidator({ label: "Qualification", minLength: 2, maxLength: 100 }),
        });
        this.specialityField = this.doctorProfileForm.field<string>("speciality", "", {
            validator: buildStringValidator({ label: "Speciality", minLength: 2, maxLength: 100 }),
        });
        this.registrationNoField = this.doctorProfileForm.field<string>("registrationNo", "", {
            validator: buildStringValidator({ label: "Registration number", minLength: 2, maxLength: 50 }),
        });
        this.careerStartDateField = this.doctorProfileForm.field<Date | null>("careerStartDate", null, {
            validator: buildDateNotInFutureValidator({ label: "Career start date" }),
        });
    }
    //#endregion


    //#region Step 1: Initiate Account Setup
    async fetchState() {
        runInAction(() => { this.initState = DataState.loading(); });
        try {
            const result = (await getAccountSetupState(this.accountSetupId)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
                this.initState = DataState.data(result);
            });
        } catch (error) {
            logger.error("Failed to fetch account setup state:", error);
            const appError = toAppError(error);
            runInAction(() => { this.initState = DataState.error(appError); });
            errorToast(appError.message, { description: appError.description });
        }
    }
    //#endregion


    //#region Step 2: Verification - Initiate OTP
    async initiateVerification(otpDeliveryChannel?: OtpDeliveryChannel) {
        if (!this.accountSetupId || !this.currentStep) return;
        runInAction(() => { this.isInitiatingVerification = true; });
        try {
            const req: InitiateAccountSetupVerificationReq = {
                accountSetupId: this.accountSetupId,
                currentStep: this.currentStep,
                otpDeliveryChannel,
            };
            const result = (await initiateAccountSetupVerification(req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
            });
        } catch (error) {
            logger.error("Failed to initiate verification:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isInitiatingVerification = false; });
        }
    }
    //#endregion


    //#region Step 2: Verification - Resend OTP
    async resendOtp() {
        if (!this.accountSetupId || !this.currentStep) return;
        runInAction(() => { this.isResendingOtp = true; });
        try {
            const req: ResendAccountSetupOtpReq = {
                accountSetupId: this.accountSetupId,
                currentStep: this.currentStep,
            };
            const result = (await resendAccountSetupOtp(req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
            });
            successToast("OTP resent successfully");
        } catch (error) {
            logger.error("Failed to resend OTP:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isResendingOtp = false; });
        }
    }
    //#endregion


    //#region Step 2: Verification - Verify OTP
    async verifyOtp() {
        if (!this.verificationForm.validateForm()) return;
        if (!this.accountSetupId || !this.currentStep) return;
        runInAction(() => { this.isVerifyingOtp = true; });
        try {
            const req: VerifyAccountSetupOtpReq = {
                accountSetupId: this.accountSetupId,
                currentStep: this.currentStep,
                otpCode: this.otpField.value.trim(),
            };
            const result = (await verifyAccountSetupOtp(req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
                this.otpField.set("");
            });
            successToast("Verification successful!");
        } catch (error) {
            logger.error("Failed to verify OTP:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isVerifyingOtp = false; });
        }
    }
    //#endregion


    //#region Step 2: Verification - Skip
    async skipVerification() {
        if (!this.accountSetupId || !this.currentStep) return;
        runInAction(() => { this.isSkippingVerification = true; });
        try {
            const req: SkipAccountSetupVerificationReq = {
                accountSetupId: this.accountSetupId,
                currentStep: this.currentStep,
            };
            const result = (await skipAccountSetupVerification(req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
            });
        } catch (error) {
            logger.error("Failed to skip verification:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isSkippingVerification = false; });
        }
    }
    //#endregion


    //#region Step 3: Set Password
    async submitPassword() {
        if (!this.passwordForm.validateForm()) return;
        if (!this.accountSetupId) return;
        runInAction(() => { this.isSettingPassword = true; });
        try {
            const req: SetAccountSetupPasswordReq = {
                password: this.newPasswordField.value.trim(),
            };
            const result = (await setAccountSetupPassword(this.accountSetupId, req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
            });
            successToast("Password set successfully!");
        } catch (error) {
            logger.error("Failed to set password:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isSettingPassword = false; });
        }
    }
    //#endregion


    //#region Step 4: Doctor Profile Setup
    setRegistrationCertificate(file: File | null) {
        runInAction(() => { this.registrationCertificateFile = file; });
    }

    setDigitalSignature(file: File | null) {
        runInAction(() => { this.digitalSignatureFile = file; });
    }

    async submitDoctorProfile() {
        if (!this.doctorProfileForm.validateForm()) return;
        if (!this.accountSetupId) return;

        // Validate file uploads
        if (!this.registrationCertificateFile) {
            errorToast("Registration certificate is required");
            return;
        }
        if (!this.digitalSignatureFile) {
            errorToast("Digital signature is required");
            return;
        }

        // Validate career start date
        if (!this.careerStartDateField.value) {
            errorToast("Career start date is required");
            return;
        }

        runInAction(() => { this.isSubmittingDoctorProfile = true; });
        try {
            const req: SetupDoctorProfileReq = {
                qualification: this.qualificationField.value.trim(),
                speciality: this.specialityField.value.trim(),
                registrationNo: this.registrationNoField.value.trim(),
                careerStartDate: this.careerStartDateField.value.toISOString().split("T")[0],
                registrationCertificate: this.registrationCertificateFile,
                digitalSignature: this.digitalSignatureFile,
            };
            const result = (await setupDoctorProfile(this.accountSetupId, req)).getOrThrow();
            runInAction(() => {
                this.accountSetupState = result;
            });
            successToast("Doctor profile saved successfully!");
        } catch (error) {
            logger.error("Failed to setup doctor profile:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isSubmittingDoctorProfile = false; });
        }
    }
    //#endregion


    //#region Navigation
    goToLogin() {
        if (this.userType.isStaff) {
            this.navigate("/admin-login");
        } else {
            this.navigate("/patient-login");
        }
    }
    //#endregion
}
//#endregion
