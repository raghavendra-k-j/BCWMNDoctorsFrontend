import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import {
    ACCOUNT_SETUP_ERROR_OTP_SESSION_EXPIRED,
    ACCOUNT_SETUP_ERROR_RATE_LIMITED,
    ACCOUNT_SETUP_ERROR_RESEND_COOLDOWN
} from "@/domain/auth/models/account-setup-models";
import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { initiateAccountSetupVerification, resendAccountSetupOtp, skipAccountSetupVerification, verifyAccountSetupOtp } from "@/domain/auth/services/auth-service";
import { OtpDeliveryChannel } from "@/domain/common/models/otp-delivery-channel";
import { VerificationMode } from "@/domain/common/models/verification-mode";
import { buildEmailValidator, buildOtpValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { calculateRemainingSeconds } from "../utils";
import { getLoginPageRoute } from "@/features/shared/routes/shared-routes";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupV2Store } from "../store";

export enum VerificationStep {
    INITIATE = "INITIATE",
    OTP_INPUT = "OTP_INPUT"
}

export const VerificationContext = createContext<VerificationStore | null>(null);
export const useVerificationStore = () => {
    const store = useContext(VerificationContext);
    if (!store) {
        throw new Error("useVerificationStore must be used within a VerificationContext.Provider");
    }
    return store;
};

export interface VerificationStoreProps {
    accountSetupV2Store: AccountSetupV2Store;
    t: TFunction;
}

export class VerificationStore {
    accountSetupV2Store: AccountSetupV2Store;
    t: TFunction;

    // Form controllers
    identifierForm = new FieldsController();
    otpForm = new FieldsController();

    // Form fields
    identifierField!: FieldState<string>;
    otpField!: FieldState<string>;

    // UI state
    currentStep: VerificationStep = VerificationStep.INITIATE;

    // Channel state (PHONE mode only)
    selectedChannel: OtpDeliveryChannel | null = null;

    // Loading states
    isSendingOtp: boolean = false;
    isResendingOtp: boolean = false;
    isVerifyingOtp: boolean = false;
    isSkipping: boolean = false;

    // Edit state
    isEditingIdentifier: boolean = false;
    isInitRateLimited: boolean = false;

    // OTP session state (from API)
    otpSessionId: string | null = null;
    nextResendAt: Date | null = null;
    resendCountdown: number = 0;
    otpExpiryMinutes: number | null = null;

    // Private
    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;
    private _hasAutoInitiated: boolean = false;

    constructor({ accountSetupV2Store, t }: VerificationStoreProps) {
        this.accountSetupV2Store = accountSetupV2Store;
        this.t = t;

        makeObservable(this, {
            currentStep: observable,
            selectedChannel: observable.ref,
            isSendingOtp: observable,
            isResendingOtp: observable,
            isVerifyingOtp: observable,
            isSkipping: observable,
            isEditingIdentifier: observable,
            isInitRateLimited: observable,
            otpSessionId: observable,
            nextResendAt: observable.ref,
            resendCountdown: observable,
            otpExpiryMinutes: observable,
        });

        this.initFields();
    }

    mount() {
        const state = this.verificationStepState;
        const otpSessionData = state?.otpSessionData;

        if (state?.identifier) {
            this.identifierField.set(state.identifier);
            this.identifierField.setDisabled(true);
        } else {
            runInAction(() => {
                this.isEditingIdentifier = true;
            });
        }

        if (otpSessionData) {
            runInAction(() => {
                this.otpSessionId = otpSessionData.otpSessionId;
                this.nextResendAt = otpSessionData.nextResendAt;
                this.otpExpiryMinutes = otpSessionData.expiryMinutes;
                this.selectedChannel = otpSessionData.otpDeliveryChannel ?? this.selectedChannel;
                this.currentStep = VerificationStep.OTP_INPUT;
            });
            this.startCountdownTimer();
        } else if (this.isPrimaryStep && this.isEmailMode && !this._hasAutoInitiated) {
            // Primary email verification can bootstrap itself, but only when no active OTP session exists yet.
            this._hasAutoInitiated = true;
            this.sendOtp(true);
        }

        // For PHONE mode, default to SMS channel
        if (this.isPhoneMode && !this.selectedChannel) {
            runInAction(() => {
                this.selectedChannel = OtpDeliveryChannel.SMS;
            });
        }
    }

    unmount() {
        this.stopCountdownTimer();
    }

    // Getters
    get verificationStepState() {
        return this.accountSetupV2Store.accountSetupState.verificationStepState;
    }

    get verificationMode(): VerificationMode | undefined {
        return this.verificationStepState?.verificationMode;
    }

    get isEmailMode(): boolean {
        return this.verificationMode === VerificationMode.EMAIL;
    }

    get isPhoneMode(): boolean {
        return this.verificationMode === VerificationMode.PHONE;
    }

    get isPrimaryStep(): boolean {
        return this.accountSetupV2Store.currentStep === AccountSetupStep.PRIMARY_VERIFICATION;
    }

    get isSecondaryStep(): boolean {
        return this.accountSetupV2Store.currentStep === AccountSetupStep.SECONDARY_VERIFICATION;
    }

    get isInitStep(): boolean {
        return this.currentStep === VerificationStep.INITIATE;
    }

    get isOtpStep(): boolean {
        return this.currentStep === VerificationStep.OTP_INPUT;
    }

    get canChangeIdentifier(): boolean {
        return this.verificationStepState?.canEditIdentifier === true;
    }

    get canSkip(): boolean {
        return this.verificationStepState?.mustVerify === false;
    }

    get canResend(): boolean {
        return this.resendCountdown === 0;
    }

    get isInitSubmitBlocked(): boolean {
        return this.isInitStep && this.isInitRateLimited && this.resendCountdown > 0;
    }

    get accountSetupId(): string {
        return this.accountSetupV2Store.accountSetupId;
    }

    private initFields() {
        if (this.isEmailMode) {
            this.identifierField = this.identifierForm.field<string>("identifier", "", {
                validator: buildEmailValidator({ label: this.t("fields.email.label", { ns: authNamespace }) })
            });
        } else {
            this.identifierField = this.identifierForm.field<string>("identifier", "", {
                validator: buildPhoneValidator({ label: this.t("fields.phone.label", { ns: authNamespace }) })
            });
        }
        this.otpField = this.otpForm.field<string>("otp", "", {
            validator: buildOtpValidator({ label: this.t("fields.otp.label", { ns: authNamespace }) })
        });
    }

    enableIdentifierEdit() {
        runInAction(() => {
            this.isEditingIdentifier = true;
            this.identifierField.reset("");
            this.identifierField.setDisabled(false);
        });
    }

    async sendOtp(skipToast: boolean = false): Promise<void> {
        if (this.isEditingIdentifier && !this.identifierForm.validateForm()) {
            return;
        }

        try {
            runInAction(() => this.isSendingOtp = true);

            const result = await initiateAccountSetupVerification({
                accountSetupId: this.accountSetupId,
                currentStep: this.accountSetupV2Store.currentStep!,
                identifier: this.isEditingIdentifier ? this.identifierField.value.trim() : undefined,
                otpDeliveryChannel: (this.isPhoneMode && this.selectedChannel) ? this.selectedChannel : undefined,
            });

            if (result.isError()) {
                throw result.getError();
            }

            const data = result.getData();
            this.accountSetupV2Store.updateState(data);
            const newState = data.accountSetupState!;
            const otpSessionData = newState.verificationStepState?.otpSessionData;

            runInAction(() => {
                this.isInitRateLimited = false;
                this.identifierField.setDisabled(true);
                this.otpSessionId = otpSessionData?.otpSessionId ?? null;
                this.nextResendAt = otpSessionData?.nextResendAt ?? null;
                this.otpExpiryMinutes = otpSessionData?.expiryMinutes ?? null;
                this.currentStep = VerificationStep.OTP_INPUT;
            });

            this.startCountdownTimer();
            // Only show toast for user-initiated actions, not auto-initiation
            if (!skipToast) {
                const messageKey = this.isEmailMode ? "emailVerification.messages.otpSent" : "phoneVerification.messages.otpSent";
                successToast(this.t(messageKey, { 
                    ns: authNamespace,
                    channel: this.selectedChannel === OtpDeliveryChannel.WHATSAPP ? "WhatsApp" : "SMS"
                }));
            }
        }
        catch (error) {
            logger.error("Error in sendOtp:", error);
            const appError = toAppError(error);
            if (this.handleRetryDelayError(appError, VerificationStep.INITIATE)) {
                return;
            }
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSendingOtp = false);
        }
    }

    async resendOtp(): Promise<void> {
        if (!this.canResend) {
            return;
        }

        try {
            runInAction(() => this.isResendingOtp = true);

            const result = await resendAccountSetupOtp({
                accountSetupId: this.accountSetupId,
                currentStep: this.accountSetupV2Store.currentStep!,
            });

            if (result.isError()) {
                throw result.getError();
            }

            const data = result.getData();
            this.accountSetupV2Store.updateState(data);
            const newState = data.accountSetupState!;
            const otpSessionData = newState.verificationStepState?.otpSessionData;

            runInAction(() => {
                this.isInitRateLimited = false;
                this.otpSessionId = otpSessionData?.otpSessionId ?? null;
                this.nextResendAt = otpSessionData?.nextResendAt ?? null;
                this.otpExpiryMinutes = otpSessionData?.expiryMinutes ?? null;
            });

            this.startCountdownTimer();
            const messageKey = this.isEmailMode ? "emailVerification.messages.otpResent" : "phoneVerification.messages.otpResent";
            successToast(this.t(messageKey, { 
                ns: authNamespace,
                channel: this.selectedChannel === OtpDeliveryChannel.WHATSAPP ? "WhatsApp" : "SMS"
            }));
        }
        catch (error) {
            logger.error("Error in resendOtp:", error);
            const appError = toAppError(error);
            if (this.handleRetryDelayError(appError, VerificationStep.OTP_INPUT)) {
                return;
            }
            if (this.handleExpiredOtpSessionError(appError)) {
                return;
            }
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isResendingOtp = false);
        }
    }

    async verifyOtp(): Promise<void> {
        if (!this.otpForm.validateForm()) {
            return;
        }

        try {
            runInAction(() => this.isVerifyingOtp = true);

            const result = await verifyAccountSetupOtp({
                accountSetupId: this.accountSetupId,
                currentStep: this.accountSetupV2Store.currentStep!,
                otpCode: this.otpField.value.trim(),
            });

            if (result.isError()) {
                throw result.getError();
            }

            this.stopCountdownTimer();
            const messageKey = this.isEmailMode ? "emailVerification.messages.verified" : "phoneVerification.messages.verified";
            successToast(this.t(messageKey, { ns: authNamespace }));
            this.accountSetupV2Store.updateState(result.getData());
        }
        catch (error) {
            logger.error("Error in verifyOtp:", error);
            const appError = toAppError(error);
            if (this.handleExpiredOtpSessionError(appError)) {
                return;
            }
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isVerifyingOtp = false);
        }
    }

    async skipVerification(): Promise<void> {
        try {
            runInAction(() => this.isSkipping = true);

            const result = await skipAccountSetupVerification({
                accountSetupId: this.accountSetupId,
                currentStep: this.accountSetupV2Store.currentStep!,
            });

            if (result.isError()) {
                throw result.getError();
            }

            this.stopCountdownTimer();
            this.accountSetupV2Store.updateState(result.getData());
        }
        catch (error) {
            logger.error("Error in skipVerification:", error);
            const appError = toAppError(error);
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSkipping = false);
        }
    }

    goBackToInitiate(): void {
        runInAction(() => {
            this.currentStep = VerificationStep.INITIATE;
            this.isInitRateLimited = false;
            if (this.canChangeIdentifier) {
                this.identifierField.setDisabled(false);
            }
            // Use reset() to clear both value and validation state (error, touched)
            this.otpField.reset("");
            this.otpSessionId = null;
            this.nextResendAt = null;
            this.resendCountdown = 0;
            this.otpExpiryMinutes = null;
        });
        this.stopCountdownTimer();
    }

    navigateToLogin() {
        const userType = this.accountSetupV2Store.userType;
        if (userType) {
            const loginRoute = getLoginPageRoute(userType);
            this.accountSetupV2Store.navigate(loginRoute);
        }
    }

    setChannel(channel: OtpDeliveryChannel) {
        runInAction(() => {
            this.selectedChannel = channel;
        });
    }

    private startCountdownTimer() {
        this.stopCountdownTimer();
        if (this.syncCountdownState() <= 0) {
            return;
        }
        this._countdownIntervalId = setInterval(() => {
            if (this.syncCountdownState() <= 0) {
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

    // The INIT step reuses nextResendAt for rate-limit blocks, but it should not behave like a resend cooldown once expired.
    private syncCountdownState(): number {
        const remaining = calculateRemainingSeconds(this.nextResendAt);
        runInAction(() => {
            this.resendCountdown = remaining;
            if (remaining <= 0 && this.isInitRateLimited) {
                this.isInitRateLimited = false;
            }
        });
        return remaining;
    }

    /**
     * Rate limiting and resend cooldown both pause the same user action, so the
     * UI reuses a single countdown path for both cases.
     */
    private handleRetryDelayError(error: ReturnType<typeof toAppError>, targetStep: VerificationStep): boolean {
        if (error.code !== ACCOUNT_SETUP_ERROR_RATE_LIMITED && error.code !== ACCOUNT_SETUP_ERROR_RESEND_COOLDOWN) {
            return false;
        }

        const retryAt = this.parseRetryAt(error.data?.blockedUntil ?? error.data?.nextResendAt, error.data?.retryAfterSeconds);
        if (!retryAt) {
            return false;
        }

        runInAction(() => {
            this.nextResendAt = retryAt;
            this.currentStep = targetStep;
            this.isInitRateLimited = targetStep === VerificationStep.INITIATE;
        });
        this.startCountdownTimer();
        return true;
    }

    private handleExpiredOtpSessionError(error: ReturnType<typeof toAppError>): boolean {
        if (error.code !== ACCOUNT_SETUP_ERROR_OTP_SESSION_EXPIRED) {
            return false;
        }

        this.goBackToInitiate();
        errorToast(error.message, { description: error.description });
        return true;
    }

    private parseRetryAt(timestampValue: unknown, retryAfterSecondsValue?: unknown): Date | null {
        if (typeof timestampValue === "string") {
            const retryAt = new Date(timestampValue);
            if (!Number.isNaN(retryAt.getTime())) {
                return retryAt;
            }
        }

        if (typeof retryAfterSecondsValue === "number" && retryAfterSecondsValue > 0) {
            return new Date(Date.now() + (retryAfterSecondsValue * 1000));
        }

        return null;
    }
}
