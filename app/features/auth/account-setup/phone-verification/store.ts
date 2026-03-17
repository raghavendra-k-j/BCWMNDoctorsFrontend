import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { initiateMobileVerification, resendMobileOtp, verifyMobileOtp } from "@/domain/auth/services/phone-verification-service";
import type { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { buildOtpValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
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
export const PhoneVerificationContext = createContext<PhoneVerificationStore | null>(null);
export const usePhoneVerificationStore = () => {
    const store = useContext(PhoneVerificationContext);
    if (!store) {
        throw new Error("usePhoneVerificationStore must be used within PhoneVerificationContext.Provider");
    }
    return store;
};
//#endregion


//#region Types
export type PhoneVerificationStep = "INITIATE" | "OTP_INPUT";
//#endregion


//#region Store Props
export interface PhoneVerificationStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}
//#endregion


//#region Store
export class PhoneVerificationStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    // Form Controllers
    phoneForm = new FieldsController();
    otpForm = new FieldsController();

    // Form Fields
    phoneField!: FieldState<string>;
    otpField!: FieldState<string>;

    // Step State
    currentStep: PhoneVerificationStep = "INITIATE";

    // Channel State
    selectedChannel: PhoneOtpChannel | null = null;

    // Loading States
    isSendingOtp: boolean = false;
    isResendingOtp: boolean = false;
    isVerifyingOtp: boolean = false;
    isSkipping: boolean = false;

    // Error State
    sendOtpError: string | null = null;

    // OTP State
    actionId: string | null = null;
    nextResendAt: Date | null = null;
    resendCountdown: number = 0;
    otpAttemptCount: number = 0;
    resendAttemptCount: number = 0;

    // Private
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    //#region Constructor
    constructor({ accountSetupStore, t }: PhoneVerificationStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            currentStep: observable,
            selectedChannel: observable.ref,
            isSendingOtp: observable,
            isResendingOtp: observable,
            isVerifyingOtp: observable,
            isSkipping: observable,
            nextResendAt: observable.ref,
            resendCountdown: observable,
            otpAttemptCount: observable,
            resendAttemptCount: observable,
            sendOtpError: observable,
        });
        this.initFields();
        const policy = this.policy;
        this.selectedChannel = policy.defaultOtpChannel ?? policy.otpChannels[0] ?? null;
    }
    //#endregion

    //#region Lifecycle
    mount() { }

    unmount() {
        this.stopCountdownTimer();
    }
    //#endregion


    //#region Getters
    get policy() {
        return this.accountSetupStore.accountSetupPolicy.phoneVerification;
    }

    get isOtpStep() {
        return this.currentStep === "OTP_INPUT";
    }

    get canResend() {
        return this.resendCountdown === 0 && !this.maxResendAttemptsReached;
    }

    get maxResendAttemptsReached() {
        return this.resendAttemptCount >= this.policy.maxResendAttempts;
    }

    get maxAttemptsReached() {
        return this.otpAttemptCount >= this.policy.maxOtpAttempts;
    }

    get remainingAttempts() {
        return Math.max(0, this.policy.maxOtpAttempts - this.otpAttemptCount);
    }

    get canSkip() {
        return !this.policy.required;
    }
    //#endregion


    //#region Init Fields
    private initFields() {
        this.phoneField = this.phoneForm.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: "Mobile number" })
        });
        this.otpField = this.otpForm.field<string>("otp", "", {
            validator: buildOtpValidator({ label: this.t("fields.otp.label", { ns: authNamespace }) })
        });
    }
    //#endregion


    //#region Channel Selection
    setChannel(channel: PhoneOtpChannel) {
        runInAction(() => {
            this.selectedChannel = channel;
        });
    }
    //#endregion


    //#region Countdown Timer
    private startCountdownTimer() {
        this.stopCountdownTimer();
        const remaining = calculateRemainingSeconds(this.nextResendAt);
        runInAction(() => { this.resendCountdown = remaining; });
        if (remaining <= 0) return;
        this._countdownIntervalId = setInterval(() => {
            const remaining = calculateRemainingSeconds(this.nextResendAt);
            runInAction(() => { this.resendCountdown = remaining; });
            if (remaining <= 0) this.stopCountdownTimer();
        }, 1000);
    }

    private stopCountdownTimer() {
        if (this._countdownIntervalId) {
            clearInterval(this._countdownIntervalId);
            this._countdownIntervalId = null;
        }
    }
    //#endregion


    //#region Send OTP
    async sendOtp(): Promise<void> {
        if (!this.phoneForm.validateForm()) return;
        try {
            runInAction(() => { this.isSendingOtp = true; this.sendOtpError = null; });
            const res = await initiateMobileVerification({
                recipient: this.phoneField.value,
                channelType: this.selectedChannel?.value ?? "SMS",
                userType: this.accountSetupStore.sessionStore.currentUser.userType.value,
            });
            const { otpSessionId } = res.getOrThrow();
            runInAction(() => {
                this.phoneField.setDisabled(true);
                this.actionId = otpSessionId;
                this.nextResendAt = new Date(Date.now() + this.policy.resendCooldownSeconds * 1000);
                this.currentStep = "OTP_INPUT";
            });
            this.startCountdownTimer();
            successToast("OTP sent to your mobile number");
        } catch (error) {
            logger.error("Error in sendOtp:", error);
            const appError = toAppError(error);
            runInAction(() => { this.sendOtpError = appError.message; });
        } finally {
            runInAction(() => this.isSendingOtp = false);
        }
    }
    //#endregion


    //#region Resend OTP
    async resendOtp(): Promise<void> {
        const allowedDueToMaxAttempts = this.maxAttemptsReached && !this.maxResendAttemptsReached;
        if ((!this.canResend && !allowedDueToMaxAttempts) || !this.actionId) return;
        try {
            runInAction(() => this.isResendingOtp = true);
            const res = await resendMobileOtp({ otpSessionId: this.actionId });
            const result = res.getOrThrow();
            runInAction(() => {
                if (result.otpSessionId) this.actionId = result.otpSessionId;
                this.nextResendAt = new Date(Date.now() + this.policy.resendCooldownSeconds * 1000);
                this.resendAttemptCount += 1;
                this.otpAttemptCount = 0;
                this.otpField.set("");
            });
            this.startCountdownTimer();
            successToast("OTP resent to your mobile number");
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
        if (!this.otpForm.validateForm() || !this.actionId) return;
        if (this.maxAttemptsReached) return;
        try {
            runInAction(() => this.isVerifyingOtp = true);
            const res = await verifyMobileOtp({
                otpSessionId: this.actionId,
                otp: Number(this.otpField.value),
            });
            res.getOrThrow();
            this.stopCountdownTimer();
            successToast("Mobile number verified successfully");
            this.accountSetupStore.markPhoneVerificationDone();
        } catch (error) {
            logger.error("Error in verifyOtp:", error);
            const appError = toAppError(error);
            runInAction(() => { this.otpAttemptCount += 1; });
            if (this.maxAttemptsReached) {
                errorToast("Too many incorrect attempts. Please request a new OTP.");
                runInAction(() => { this.otpField.set(""); });
            } else {
                errorToast(appError.message, {
                    description: `${appError.description ?? ""} ${this.remainingAttempts} attempt${this.remainingAttempts === 1 ? "" : "s"} remaining.`.trim()
                });
            }
        } finally {
            runInAction(() => this.isVerifyingOtp = false);
        }
    }
    //#endregion


    //#region Skip Verification (Mock)
    async skipVerification(): Promise<void> {
        try {
            runInAction(() => this.isSkipping = true);
            await new Promise(resolve => setTimeout(resolve, 400));
            this.stopCountdownTimer();
            this.accountSetupStore.markPhoneVerificationDone();
        } catch (error) {
            logger.error("Error in skipVerification:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isSkipping = false);
        }
    }
    //#endregion


    //#region Go Back to Phone Entry
    goBackToPhone(): void {
        runInAction(() => {
            this.currentStep = "INITIATE";
            this.phoneField.setDisabled(false);
            this.otpField.set("");
            this.actionId = null;
            this.otpAttemptCount = 0;
            this.resendAttemptCount = 0;
        });
        this.stopCountdownTimer();
    }
    //#endregion
}
//#endregion
