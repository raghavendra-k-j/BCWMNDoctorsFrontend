import { makeObservable, observable, action, runInAction, computed } from "mobx";
import { createContext, useContext } from "react";
import {
    initiatePasswordReset,
    resendPasswordResetOtp,
    verifyPasswordResetOtp,
    setPassword
} from "@/domain/auth/services/forgot-password-service";
import { toast } from "@/ui/components/toast";
type OtpChannel = "EMAIL" | "SMS" | "WHATSAPP";
import { FieldState } from "@/ui/forms/field-state";
import { getIdentifierType } from "@/core/utils/identifier-util";
import { FieldsController } from "@/ui/forms/fields-controller";
import { buildIdentifierValidator } from "@/domain/validation/auth-validators";
import { buildNewPasswordValidator } from "@/domain/validation/common-validations";
import type { TFunction } from "i18next";
import { authNamespace } from "@/i18n/namespaces";

export type DeliveryMethod = "EMAIL" | "SMS" | "WHATSAPP";
export type FlowStep = "IDENTIFIER_INPUT" | "METHOD_SELECTION" | "OTP_INPUT" | "RESET_PASSWORD" | "SUCCESS";

export class ForgotPasswordStore {
    step: FlowStep = "IDENTIFIER_INPUT";

    // Form Controller
    form = new FieldsController();

    // Inputs
    identifierField!: FieldState<string>;
    otpField!: FieldState<string>;
    newPasswordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;

    // State
    isMobile: boolean = false;
    isLoading: boolean = false;
    otpSessionId: string | null = null;
    maskedIdentifier: string = "";
    activeChannel: OtpChannel | null = null;
    t: TFunction;
    userType: "PATIENT" | "STAFF";

    // Countdown state
    resendCountdown: number = 0;
    nextResendAt: Date | null = null;
    resendAttemptCount: number = 0;
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    private readonly MAX_RESEND_ATTEMPTS = 3;
    private readonly RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

    constructor({ t, userType = "PATIENT" }: { t: TFunction; userType?: "PATIENT" | "STAFF" }) {
        this.t = t;
        this.userType = userType;

        makeObservable(this, {
            step: observable,
            isMobile: observable,
            isLoading: observable,
            maskedIdentifier: observable,
            activeChannel: observable,
            resendCountdown: observable,
            nextResendAt: observable.ref,
            resendAttemptCount: observable,
            canResend: computed,
            maxResendAttemptsReached: computed,

            submitIdentifier: action,
            selectMethod: action,
            resendOtp: action,
            verifyOtp: action,
            submitNewPassword: action,
            reset: action,
            changeIdentifier: action
        });

        this.initFields();
    }

    //#region Computed
    get canResend(): boolean {
        return this.resendCountdown === 0 && !this.maxResendAttemptsReached;
    }

    get maxResendAttemptsReached(): boolean {
        return this.resendAttemptCount >= this.MAX_RESEND_ATTEMPTS;
    }
    //#endregion

    //#region Lifecycle
    unmount() {
        this.stopCountdownTimer();
    }
    //#endregion

    private initFields() {
        this.identifierField = this.form.field<string>("identifier", "", {
            validator: buildIdentifierValidator({ t: this.t })
        });

        this.otpField = this.form.field<string>("otp", "");

        this.newPasswordField = this.form.field<string>("newPassword", "", {
            validator: buildNewPasswordValidator({ t: this.t })
        });

        this.confirmPasswordField = this.form.field<string>("confirmPassword", "", {
            validator: (val) => {
                if (!val) return this.t("validations.required", { ns: authNamespace, defaultValue: "Required" });
                if (val !== this.newPasswordField.value) return this.t("validations.passwordsDoNotMatch", { ns: authNamespace, defaultValue: "Passwords do not match" });
                return null;
            }
        });
    }

    async submitIdentifier() {
        if (this.identifierField.hasError || !this.identifierField.value) {
            this.identifierField.validate();
            if (this.identifierField.hasError) return;
        }

        const value = this.identifierField.value;
        runInAction(() => this.isLoading = true);

        const type = getIdentifierType(value);
        if (type === 'unknow') {
            runInAction(() => {
                this.isLoading = false;
                this.identifierField.error = this.t("validations.validPatientIdentifier", { ns: authNamespace });
            });
            return;
        }

        const isNum = type === 'phone';
        runInAction(() => this.isMobile = isNum);

        if (this.isMobile) {
            runInAction(() => {
                this.step = "METHOD_SELECTION";
                this.isLoading = false;
            });
        } else {
            try {
                const res = await initiatePasswordReset({
                    recipient: value,
                    userType: this.userType,
                    channelType: "email",
                });
                runInAction(() => {
                    this.isLoading = false;
                    if (!res.isError() && res.data) {
                        this.otpSessionId = res.data.otpSessionId;
                        this.maskedIdentifier = res.data.maskedIdentifier ?? value;
                        this.activeChannel = "EMAIL";
                        this.step = "OTP_INPUT";
                        this.nextResendAt = new Date(Date.now() + this.RESEND_COOLDOWN_MS);
                        toast.success(this.t("forgotPassword.otpSentEmail", { ns: authNamespace, defaultValue: "OTP sent to your email" }));
                    } else if (res.isError()) {
                        this.identifierField.error = res.error?.message || "Failed to send OTP";
                        toast.error(res.error?.message || "Failed to send OTP");
                    }
                });
                this.startCountdownTimer();
            } catch (err: any) {
                runInAction(() => {
                    this.isLoading = false;
                    toast.error(err.message || "Something went wrong");
                });
            }
        }
    }

    async selectMethod(method: "SMS" | "WHATSAPP") {
        runInAction(() => this.isLoading = true);

        try {
            const res = await initiatePasswordReset({
                recipient: this.identifierField.value,
                userType: this.userType,
                channelType: method.toLowerCase(),
            });
            runInAction(() => {
                this.isLoading = false;
                if (!res.isError() && res.data) {
                    this.otpSessionId = res.data.otpSessionId;
                    this.maskedIdentifier = res.data.maskedIdentifier ?? this.identifierField.value;
                    this.activeChannel = method;
                    this.step = "OTP_INPUT";
                    this.nextResendAt = new Date(Date.now() + this.RESEND_COOLDOWN_MS);
                    toast.success(this.t(`forgotPassword.otpSent${method}`, { ns: authNamespace, defaultValue: `OTP sent via ${method}` }));
                } else if (res.isError()) {
                    toast.error(res.error?.message || "Failed to send OTP");
                }
            });
            this.startCountdownTimer();
        } catch (err: any) {
            runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    async resendOtp() {
        if (!this.otpSessionId || !this.canResend) return;

        runInAction(() => this.isLoading = true);

        try {
            const res = await resendPasswordResetOtp({ otpSessionId: this.otpSessionId });
            runInAction(() => {
                this.isLoading = false;
                if (!res.isError()) {
                    if (res.data?.otpSessionId) {
                        this.otpSessionId = res.data.otpSessionId;
                    }
                    this.nextResendAt = new Date(Date.now() + this.RESEND_COOLDOWN_MS);
                    this.resendAttemptCount += 1;
                    toast.success(this.t("forgotPassword.otpResent", { ns: authNamespace, defaultValue: "OTP resent successfully" }));
                } else {
                    toast.error(res.error?.message || "Failed to resend OTP");
                }
            });
            this.startCountdownTimer();
        } catch (err: any) {
            runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    async verifyOtp() {
        if (!this.otpSessionId) return;

        if (!this.otpField.value) {
            runInAction(() => {
                this.otpField.error = this.t("forgotPassword.otp.required", { ns: authNamespace, defaultValue: "Please enter the verification code" });
            });
            return;
        }

        runInAction(() => this.isLoading = true);

        try {
            const res = await verifyPasswordResetOtp({
                otpSessionId: this.otpSessionId,
                otp: this.otpField.value,
            });
            runInAction(() => {
                this.isLoading = false;
                if (!res.isError()) {
                    this.step = "RESET_PASSWORD";
                    this.stopCountdownTimer();
                    toast.success(this.t("forgotPassword.otpVerified", { ns: authNamespace, defaultValue: "OTP verified" }));
                } else {
                    this.otpField.error = res.error?.message || "Invalid OTP";
                    toast.error(res.error?.message || "Invalid OTP");
                }
            });
        } catch (err: any) {
            runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    async submitNewPassword() {
        this.newPasswordField.validate();
        this.confirmPasswordField.validate();

        if (this.newPasswordField.hasError || this.confirmPasswordField.hasError) return;
        if (!this.otpSessionId) return;

        runInAction(() => this.isLoading = true);

        try {
            const res = await setPassword({
                otpSessionId: this.otpSessionId,
                password: this.newPasswordField.value,
            });
            runInAction(() => {
                this.isLoading = false;
                if (res.isError()) {
                    this.newPasswordField.error = res.error?.message || "Failed to set password";
                    toast.error(res.error?.message || "Failed to set password");
                } else {
                    this.step = "SUCCESS";
                    toast.success(this.t("forgotPassword.passwordResetSuccess", { ns: authNamespace, defaultValue: "Password reset successfully" }));
                }
            });
        } catch (err: any) {
            runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    changeIdentifier() {
        this.step = "IDENTIFIER_INPUT";
        this.otpField.reset("");
        this.activeChannel = null;
        this.otpSessionId = null;
        this.resendAttemptCount = 0;
        this.newPasswordField.reset("");
        this.confirmPasswordField.reset("");
        this.stopCountdownTimer();
    }

    reset() {
        this.step = "IDENTIFIER_INPUT";
        this.identifierField.reset("");
        this.otpField.reset("");
        this.newPasswordField.reset("");
        this.confirmPasswordField.reset("");
        this.activeChannel = null;
        this.otpSessionId = null;
        this.isMobile = false;
        this.resendAttemptCount = 0;
        this.stopCountdownTimer();
    }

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
        runInAction(() => {
            this.resendCountdown = 0;
        });
    }
    //#endregion
}

export const ForgotPasswordContext = createContext<ForgotPasswordStore | null>(null);

export const useForgotPasswordStore = () => {
    const store = useContext(ForgotPasswordContext);
    if (!store) {
        throw new Error("useForgotPasswordStore must be used within ForgotPasswordContext");
    }
    return store;
};
