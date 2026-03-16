import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { skipEmailVerification } from "@/domain/auth/services/account-setup-service";
import { VerificationIntent } from "@/domain/common/models/verification-intent";
import { initEmailVerification, resendEmailOtp, verifyEmailOtp } from "@/domain/common/services/verification-service";
import { buildEmailValidator, buildOtpValidator } from "@/domain/validation/common-validations";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";
import { calculateRemainingSeconds } from "../utils";

//#region Context, Hooks
export const EmailVerificationContext = createContext<EmailVerificationStore | null>(null);
export const useEmailVerificationStore = () => {
    const store = useContext(EmailVerificationContext);
    if (!store) {
        throw new Error("useEmailVerificationStore must be used within EmailVerificationContext.Provider");
    }
    return store;
};
//#endregion


//#region Types
export type EmailVerificationStep = "INITIATE" | "OTP_INPUT";
//#endregion


//#region Store Props
export interface EmailVerificationStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}
//#endregion


//#region Store
export class EmailVerificationStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    // Form Controllers
    emailForm = new FieldsController();
    otpForm = new FieldsController();

    // Form Fields
    emailField!: FieldState<string>;
    otpField!: FieldState<string>;

    // Step State
    currentStep: EmailVerificationStep = "INITIATE";

    // Loading States
    isSendingOtp: boolean = false;
    isResendingOtp: boolean = false;
    isVerifyingOtp: boolean = false;
    isSkipping: boolean = false;

    // OTP State
    actionId: string | null = null;
    nextResendAt: Date | null = null;
    resendCountdown: number = 0;
    otpExpiryMinutes: number | null = null;

    // Private
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    //#region Constructor
    constructor({ accountSetupStore, t }: EmailVerificationStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            currentStep: observable,
            isSendingOtp: observable,
            isResendingOtp: observable,
            isVerifyingOtp: observable,
            isSkipping: observable,
            nextResendAt: observable.ref,
            resendCountdown: observable,
            otpExpiryMinutes: observable,
        });
        this.initFields();
    }
    //#endregion

    //#region Lifecycle
    mount() {
        // No initial data loading required
    }

    unmount() {
        this.stopCountdownTimer();
    }
    //#endregion


    //#region Common Getters
    get actor() {
        return this.accountSetupStore.sessionStore.currentUser;
    }

    get policy() {
        return this.accountSetupStore.accountSetupPolicy.emailVerification;
    }

    get isInitStep() {
        return this.currentStep === "INITIATE";
    }

    get isOtpStep() {
        return this.currentStep === "OTP_INPUT";
    }

    get canResend() {
        return this.resendCountdown === 0;
    }

    get canSkip() {
        return !this.policy.required;
    }
    //#endregion


    //#region Init Fields
    private initFields() {
        this.emailField = this.emailForm.field<string>("email", this.actor.email ?? "", {
            validator: buildEmailValidator({ label: this.t("fields.email.label", { ns: authNamespace }) })
        });
        this.otpField = this.otpForm.field<string>("otp", "", {
            validator: buildOtpValidator({ label: this.t("fields.otp.label", { ns: authNamespace }) })
        });
    }
    //#endregion


    //#region Countdown Timer
    private startCountdownTimer() {
        this.stopCountdownTimer();

        // Calculate initial remaining seconds
        const remaining = calculateRemainingSeconds(this.nextResendAt);
        runInAction(() => {
            this.resendCountdown = remaining;
        });

        if (remaining <= 0) {
            return;
        }

        // Update every second
        this._countdownIntervalId = setInterval(() => {
            const remaining = calculateRemainingSeconds(this.nextResendAt);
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


    //#region Compute Intent
    private computeIntent(): VerificationIntent {
        const email = this.emailField.value.trim();
        if (!this.actor.email || this.actor.email !== email) {
            return VerificationIntent.UPDATE_EMAIL;
        }
        return VerificationIntent.VERIFY_EMAIL;
    }
    //#endregion


    //#region Send OTP
    async sendOtp(): Promise<void> {
        if (!this.emailForm.validateForm()) {
            return;
        }
        try {
            runInAction(() => this.isSendingOtp = true);
            const result = (await initEmailVerification({
                email: this.emailField.value.trim(),
                intent: this.computeIntent()
            })).getOrThrow();
            runInAction(() => {
                this.emailField.setDisabled(true);
                this.actionId = result.actionId;
                this.nextResendAt = result.nextResendAt;
                this.otpExpiryMinutes = result.otpExpiryMinutes;
                this.currentStep = "OTP_INPUT";
            });
            this.startCountdownTimer();
            successToast(this.t("emailVerification.messages.otpSent", { ns: authNamespace }));
        }
        catch (error) {
            logger.error("Error in sendOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSendingOtp = false);
        }
    }
    //#endregion


    //#region Resend OTP
    async resendOtp(): Promise<void> {
        if (!this.actionId || !this.canResend) {
            return;
        }
        try {
            runInAction(() => this.isResendingOtp = true);
            const result = (await resendEmailOtp({ actionId: this.actionId })).getOrThrow();
            runInAction(() => {
                this.nextResendAt = result.nextResendAt;
                this.otpExpiryMinutes = result.otpExpiryMinutes;
            });
            this.startCountdownTimer();
            successToast(this.t("emailVerification.messages.otpResent", { ns: authNamespace }));
        }
        catch (error) {
            logger.error("Error in resendOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isResendingOtp = false);
        }
    }
    //#endregion


    //#region Verify OTP
    async verifyOtp(): Promise<void> {
        if (!this.otpForm.validateForm() || !this.actionId) {
            return;
        }
        try {
            runInAction(() => this.isVerifyingOtp = true);
            (await verifyEmailOtp({
                actionId: this.actionId,
                otp: this.otpField.value.trim()
            })).getOrThrow();
            this.stopCountdownTimer();
            successToast(this.t("emailVerification.messages.verified", { ns: authNamespace }));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error in verifyOtp:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isVerifyingOtp = false);
        }
    }
    //#endregion


    //#region Skip Verification
    async skipVerification(): Promise<void> {
        try {
            runInAction(() => this.isSkipping = true);
            const result = await skipEmailVerification();
            if (result.isError()) {
                throw result.error;
            }
            this.stopCountdownTimer();
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error in skipVerification:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSkipping = false);
        }
    }
    //#endregion


    //#region Change Email (Go Back)
    goBackToEmail(): void {
        runInAction(() => {
            this.currentStep = "INITIATE";
            this.emailField.setDisabled(false);
            this.otpField.set("");
            this.actionId = null;
        });
        this.stopCountdownTimer();
    }
    //#endregion
}
//#endregion
