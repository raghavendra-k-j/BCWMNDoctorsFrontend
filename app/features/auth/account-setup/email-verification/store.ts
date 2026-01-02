import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { skipEmailVerification } from "@/domain/auth/services/account-setup-service";
import { VerificationIntent } from "@/domain/common/models/verification-intent";
import { initEmailVerification, resendEmailOtp, verifyEmailOtp } from "@/domain/common/services/verification-service";
import { buildEmailValidator, buildOtpValidator } from "@/domain/validation/common-validations";
import { errorToast, successToast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";
import { calculateRemainingSeconds } from "../utils";

//#region Context, Hooks and Types
export const EmailVerificationContext = createContext<EmailVerificationStore | null>(null);
export const useEmailVerificationStore = () => {
    const store = useContext(EmailVerificationContext);
    if (!store) {
        throw new Error("useEmailVerificationStore must be used within EmailVerificationContext.Provider");
    }
    return store;
};

export type EmailVerificationStep = "INITIATE" | "OTP_INPUT" | "VERIFIED";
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

    // Form Controller
    emailForm = new FieldsController();
    otpForm = new FieldsController();

    // Fields
    emailField!: FieldState<string>;
    otpField!: FieldState<string>;

    // State
    currentStep: EmailVerificationStep = "INITIATE";
    initVerificationState: DataState<void> = DataState.init();
    resentOtpState: DataState<void> = DataState.init();
    verifyOtpState: DataState<void> = DataState.init();
    skipState: DataState<void> = DataState.init();

    actionId: string | null = null;
    nextResendAt: Date | null = null;
    resendCountdown: number = 0;

    // Private
    private countdownIntervalId: ReturnType<typeof setInterval> | null = null;


    constructor({ accountSetupStore, t }: EmailVerificationStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            currentStep: observable,
            initVerificationState: observable.ref,
            resentOtpState: observable.ref,
            verifyOtpState: observable.ref,
            skipState: observable.ref,
            nextResendAt: observable.ref,
            resendCountdown: observable,
        });
        this.initFields();
    }

    //#region Lifecycle
    mount() {
        // Nothing to do on mount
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

    get isVerifiedStep() {
        return this.currentStep === "VERIFIED";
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
            validator: buildEmailValidator({ label: this.t("fields.email.label") })
        });
        this.otpField = this.otpForm.field<string>("otp", "", {
            validator: buildOtpValidator({ label: this.t("fields.otp.label") })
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
        this.countdownIntervalId = setInterval(() => {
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
        if (this.countdownIntervalId) {
            clearInterval(this.countdownIntervalId);
            this.countdownIntervalId = null;
        }
    }
    //#endregion


    //#region Compute Intent
    private computeIntent() {
        const email = this.emailField.value;
        if (!this.actor.email || this.actor.email !== email) {
            return VerificationIntent.UPDATE_EMAIL;
        }
        return VerificationIntent.VERIFY_EMAIL;
    }
    //#endregion


    //#region Init Request
    async initRequest() {
        try {
            runInAction(() => {
                this.initVerificationState = DataState.loading();
            });
            const result = (await initEmailVerification({ email: this.emailField.value, intent: this.computeIntent() })).getOrThrow();
            runInAction(() => {
                this.emailField.setDisabled(true);
                this.actionId = result.actionId;
                this.nextResendAt = result.nextResendAt;
                this.currentStep = "OTP_INPUT";
                this.initVerificationState = DataState.data(undefined);
            });
            this.startCountdownTimer();
            successToast(this.t("verification.messages.emailOtpSent"));
        }
        catch (error) {
            logger.error("Error in initRequest", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initVerificationState = DataState.error(appError);
            });
            errorToast(appError.message, { description: appError.description });
        }
    }
    //#endregion


    //#region Resend OTP
    async resendOtp() {
        try {
            runInAction(() => {
                this.resentOtpState = DataState.loading();
            });
            const result = (await resendEmailOtp({ actionId: this.actionId! })).getOrThrow();
            runInAction(() => {
                this.nextResendAt = result.nextResendAt;
                this.resentOtpState = DataState.data(undefined);
            });
            this.startCountdownTimer();
            successToast(this.t("verification.messages.emailOtpResent"));
        }
        catch (error) {
            logger.error("Error in resendOtp", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
            runInAction(() => {
                this.resentOtpState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Verify OTP
    async verifyOtp() {
        if (!this.otpForm.validateForm() || !this.actionId) {
            return;
        }
        try {
            runInAction(() => {
                this.verifyOtpState = DataState.loading();
            });
            const result = (await verifyEmailOtp({ actionId: this.actionId!, otp: this.otpField.value })).getOrThrow();
            runInAction(() => {
                this.verifyOtpState = DataState.data(undefined);
            });
            this.stopCountdownTimer();
            successToast(this.t("verification.messages.emailVerified"));
            this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error in verifyOtp", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
            runInAction(() => {
                this.verifyOtpState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Skip Verification
    async skipEmailVerification() {
        try {
            runInAction(() => {
                this.skipState = DataState.loading();
            });
            (await skipEmailVerification()).getOrThrow();
            runInAction(() => {
                this.skipState = DataState.data(undefined);
            });
            this.stopCountdownTimer();
            this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error in skipEmailVerification", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
            runInAction(() => {
                this.skipState = DataState.error(appError);
            });
        }
    }
    //#endregion
}

