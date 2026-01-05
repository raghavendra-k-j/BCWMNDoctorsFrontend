import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import {
    initiatePasswordReset,
    resendPasswordResetOtp,
    verifyPasswordResetOtp,
    resetPassword} from "@/domain/auth/services/forgot-password-service";
import { UserType } from "@/domain/common/models/user-type";
import { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import type { PasswordResetPolicy } from "@/domain/common/models/password-reset-policy";
import {
    buildEmailValidator,
    buildPhoneValidator,
    buildOtpValidator,
    buildNewPasswordValidator,
    buildConfirmPasswordValidator
} from "@/domain/validation/common-validations";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction, computed } from "mobx";
import type { NavigateFunction } from "react-router";
import type { ResetMethod, ResetFlowStep } from "./models";

//#region Store Props
export interface ForgotPassStoreProps {
    navigate: NavigateFunction;
    t: TFunction;
    facilityId?: number;
}
//#endregion


//#region Store
export class ForgotPassStore {
    // Dependencies
    navigate: NavigateFunction;
    t: TFunction;
    facilityId: number;

    // Policy (hardcoded for now, can be fetched from API later)
    policy: PasswordResetPolicy = {
        emailResetEnabled: true,
        phoneResetEnabled: true,
        otpLength: 6,
        otpChannels: [PhoneOtpChannel.SMS, PhoneOtpChannel.WHATSAPP],
        defaultOtpChannel: PhoneOtpChannel.SMS,
    };

    // Form Controllers
    emailForm = new FieldsController();
    phoneForm = new FieldsController();
    otpForm = new FieldsController();
    passwordForm = new FieldsController();

    // Form Fields
    emailField!: FieldState<string>;
    phoneField!: FieldState<string>;
    otpField!: FieldState<string>;
    newPasswordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;

    // State
    selectedMethod: ResetMethod = "EMAIL";
    currentStep: ResetFlowStep = "INITIATE";
    selectedOtpChannel: PhoneOtpChannel = PhoneOtpChannel.SMS;

    // API Response State
    verificationId: number | null = null;
    maskedIdentifier: string = "";

    // Loading States
    isSendingOtp: boolean = false;
    isResendingOtp: boolean = false;
    isVerifyingOtp: boolean = false;
    isResettingPassword: boolean = false;

    // Countdown State
    nextResendAt: Date | null = null;
    resendCountdown: number = 0;
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    //#region Constructor
    constructor({ navigate, t, facilityId = 1 }: ForgotPassStoreProps) {
        this.navigate = navigate;
        this.t = t;
        this.facilityId = facilityId;

        makeObservable(this, {
            selectedMethod: observable,
            currentStep: observable,
            selectedOtpChannel: observable.ref,
            verificationId: observable,
            maskedIdentifier: observable,
            isSendingOtp: observable,
            isResendingOtp: observable,
            isVerifyingOtp: observable,
            isResettingPassword: observable,
            nextResendAt: observable.ref,
            resendCountdown: observable,
            // Computed
            canResend: computed,
            showTabs: computed,
        });

        this.initFields();
    }
    //#endregion


    //#region Lifecycle
    mount() {
        // Initialize default OTP channel from policy
        if (this.policy.defaultOtpChannel) {
            this.selectedOtpChannel = this.policy.defaultOtpChannel;
        }
    }

    unmount() {
        this.stopCountdownTimer();
    }
    //#endregion


    //#region Computed
    get canResend(): boolean {
        return this.resendCountdown === 0;
    }

    get showTabs(): boolean {
        return this.policy.emailResetEnabled && this.policy.phoneResetEnabled;
    }

    get isEmailOnly(): boolean {
        return this.policy.emailResetEnabled && !this.policy.phoneResetEnabled;
    }

    get isPhoneOnly(): boolean {
        return !this.policy.emailResetEnabled && this.policy.phoneResetEnabled;
    }
    //#endregion


    //#region Init Fields
    private initFields() {
        this.emailField = this.emailForm.field<string>("email", "", {
            validator: buildEmailValidator({ label: this.t("fields.email.label", { ns: authNamespace }) })
        });

        this.phoneField = this.phoneForm.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: this.t("fields.phone.label", { ns: authNamespace }) })
        });

        this.otpField = this.otpForm.field<string>("otp", "", {
            validator: buildOtpValidator({
                label: this.t("fields.otp.label", { ns: authNamespace }),
                length: () => this.policy.otpLength
            })
        });

        this.newPasswordField = this.passwordForm.field<string>("newPassword", "", {
            validator: buildNewPasswordValidator({ t: this.t })
        });

        this.confirmPasswordField = this.passwordForm.field<string>("confirmPassword", "", {
            validator: buildConfirmPasswordValidator({
                t: this.t,
                getNewPassword: () => this.newPasswordField.value
            })
        });
    }
    //#endregion


    //#region Method Selection
    selectMethod(method: ResetMethod) {
        runInAction(() => {
            this.selectedMethod = method;
            this.currentStep = "INITIATE";
            this.resetState();
        });
    }

    selectOtpChannel(channel: PhoneOtpChannel) {
        runInAction(() => {
            this.selectedOtpChannel = channel;
        });
    }
    //#endregion


    //#region Send OTP
    async sendOtp(): Promise<void> {
        const form = this.selectedMethod === "EMAIL" ? this.emailForm : this.phoneForm;
        if (!form.validateForm()) {
            return;
        }

        try {
            runInAction(() => this.isSendingOtp = true);

            const req = this.selectedMethod === "EMAIL"
                ? {
                    facilityId: this.facilityId,
                    userType: UserType.PATIENT,
                    email: this.emailField.value.trim()
                }
                : {
                    facilityId: this.facilityId,
                    userType: UserType.PATIENT,
                    phone: this.phoneField.value.trim(),
                    otpChannel: this.selectedOtpChannel.value
                };

            const result = await initiatePasswordReset(req);

            if (result.isError()) {
                throw result.error;
            }

            const data = result.data!;
            runInAction(() => {
                this.verificationId = data.verificationId;
                this.maskedIdentifier = data.maskedIdentifier;
                this.currentStep = "OTP_INPUT";
                // Set countdown for resend (60 seconds)
                this.nextResendAt = new Date(Date.now() + 60000);
            });
            this.startCountdownTimer();
            successToast(this.t("forgotPass.messages.otpSent", { ns: authNamespace }));
        } catch (error) {
            logger.error("Error in sendOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isSendingOtp = false);
        }
    }
    //#endregion


    //#region Resend OTP
    async resendOtp(): Promise<void> {
        if (!this.verificationId || !this.canResend) {
            return;
        }

        try {
            runInAction(() => this.isResendingOtp = true);

            const result = await resendPasswordResetOtp({
                facilityId: this.facilityId,
                verificationId: this.verificationId,
                newChannel: this.selectedMethod === "PHONE" ? this.selectedOtpChannel.value : undefined
            });

            if (result.isError()) {
                throw result.error;
            }

            const data = result.data!;
            runInAction(() => {
                this.verificationId = data.verificationId;
                this.maskedIdentifier = data.maskedIdentifier;
                this.nextResendAt = new Date(Date.now() + 60000);
            });
            this.startCountdownTimer();
            successToast(this.t("forgotPass.messages.otpResent", { ns: authNamespace }));
        } catch (error) {
            logger.error("Error in resendOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isResendingOtp = false);
        }
    }
    //#endregion


    //#region Verify OTP
    async verifyOtp(): Promise<void> {
        if (!this.otpForm.validateForm() || !this.verificationId) {
            return;
        }

        try {
            runInAction(() => this.isVerifyingOtp = true);

            const result = await verifyPasswordResetOtp({
                facilityId: this.facilityId,
                verificationId: this.verificationId,
                code: this.otpField.value.trim()
            });

            if (result.isError()) {
                throw result.error;
            }

            const data = result.data!;
            if (!data.success) {
                throw new Error(this.t("forgotPass.errors.invalidOtp", { ns: authNamespace }));
            }

            runInAction(() => {
                this.currentStep = "SET_PASSWORD";
            });
            this.stopCountdownTimer();
            successToast(this.t("forgotPass.messages.otpVerified", { ns: authNamespace }));
        } catch (error) {
            logger.error("Error in verifyOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isVerifyingOtp = false);
        }
    }
    //#endregion


    //#region Reset Password
    async submitNewPassword(): Promise<void> {
        if (!this.passwordForm.validateForm() || !this.verificationId) {
            return;
        }

        try {
            runInAction(() => this.isResettingPassword = true);

            const result = await resetPassword({
                facilityId: this.facilityId,
                verificationId: this.verificationId,
                newPassword: this.newPasswordField.value.trim()
            });

            if (result.isError()) {
                throw result.error;
            }

            runInAction(() => {
                this.currentStep = "SUCCESS";
            });
            successToast(this.t("forgotPass.messages.passwordReset", { ns: authNamespace }));
        } catch (error) {
            logger.error("Error in submitNewPassword:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isResettingPassword = false);
        }
    }
    //#endregion


    //#region Navigation
    goBack() {
        if (this.currentStep === "OTP_INPUT") {
            runInAction(() => {
                this.currentStep = "INITIATE";
                this.otpField.set("");
                this.verificationId = null;
            });
            this.stopCountdownTimer();
        } else if (this.currentStep === "SET_PASSWORD") {
            // Can't go back from password step
        }
    }

    goToLogin() {
        this.navigate("/patient-login", { replace: true });
    }
    //#endregion


    //#region Reset State
    private resetState() {
        this.emailField.set("");
        this.phoneField.set("");
        this.otpField.set("");
        this.newPasswordField.set("");
        this.confirmPasswordField.set("");
        this.verificationId = null;
        this.maskedIdentifier = "";
        this.stopCountdownTimer();
    }
    //#endregion


    //#region Countdown Timer
    private startCountdownTimer() {
        this.stopCountdownTimer();

        const calcRemaining = () => {
            if (!this.nextResendAt) return 0;
            return Math.max(0, Math.ceil((this.nextResendAt.getTime() - Date.now()) / 1000));
        };

        runInAction(() => {
            this.resendCountdown = calcRemaining();
        });

        if (this.resendCountdown <= 0) return;

        this._countdownIntervalId = setInterval(() => {
            const remaining = calcRemaining();
            runInAction(() => {
                this.resendCountdown = remaining;
            });
            if (remaining <= 0) {
                this.stopCountdownTimer();
            }
        }, 1000);
    }

    private stopCountdownTimer() {
        if (this._countdownIntervalId) {
            clearInterval(this._countdownIntervalId);
            this._countdownIntervalId = null;
        }
    }
    //#endregion
}
//#endregion
