import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { TFunction } from "i18next";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { errorToast, successToast } from "@/ui/components/toast";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { verify2faOtp, resend2faOtp, initiate2fa } from "@/domain/auth/services/two-fa-service";
import { saveAuthDetails } from "@/domain/auth/services/auth-service";
import type { SessionStore } from "@/features/session/store";
import type { CurrentUser } from "@/domain/common/models/current-user";
import type { AuthToken } from "@/domain/common/models/auth-token";
import { UserType } from "@/domain/common/models/user-type";
import type { TwoFaChannel } from "@/domain/auth/models/two-fa-models";
import { authNamespace } from "@/i18n/namespaces";
import { calculateRemainingSeconds } from "../account-setup-v2/utils";

const OTP_EXPIRY_SECONDS = 60;

//#region Context
export const TwoFaContext = createContext<TwoFaStore | null>(null);

export const useTwoFaStore = () => {
    const store = useContext(TwoFaContext);
    if (!store) throw new Error("useTwoFaStore must be used within TwoFaContext.Provider");
    return store;
};
//#endregion

//#region Props
export interface TwoFaStoreProps {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
    currentUser: CurrentUser;
    authToken: AuthToken;
    userType: UserType;
    rememberMe: boolean;
    redirectPath: string;
    otpSessionId: string;
    recipient: string;
}
//#endregion

//#region Store
export class TwoFaStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    // Passed from login
    currentUser: CurrentUser;
    authToken: AuthToken;
    userType: UserType;
    rememberMe: boolean;
    redirectPath: string;
    recipient: string;

    // Mutable state
    otpSessionId: string;
    selectedChannel: TwoFaChannel = "sms";
    isVerifying: boolean = false;
    isResending: boolean = false;
    otpExpiresAt: Date | null = null;
    otpCountdown: number = 0;

    form = new FieldsController();
    otpField!: FieldState<string>;

    private _countdownIntervalId: ReturnType<typeof setInterval> | null = null;

    constructor(props: TwoFaStoreProps) {
        this.sessionStore = props.sessionStore;
        this.navigate = props.navigate;
        this.t = props.t;
        this.currentUser = props.currentUser;
        this.authToken = props.authToken;
        this.userType = props.userType;
        this.rememberMe = props.rememberMe;
        this.redirectPath = props.redirectPath;
        this.otpSessionId = props.otpSessionId;
        this.recipient = props.recipient;

        makeObservable(this, {
            otpSessionId: observable,
            selectedChannel: observable,
            isVerifying: observable,
            isResending: observable,
            otpExpiresAt: observable.ref,
            otpCountdown: observable,
        });

        this.initFields();
        runInAction(() => {
            this.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);
        });
        this.startCountdownTimer();
    }

    private initFields() {
        this.otpField = this.form.field<string>("otp", "", {
            validator: (value) => {
                if (!value || value.trim().length === 0) return "OTP is required";
                if (value.trim().length < 4) return "OTP must be at least 4 digits";
                return null;
            },
        });
    }

    //#region Countdown Timer
    private startCountdownTimer() {
        this.stopCountdownTimer();
        const remaining = calculateRemainingSeconds(this.otpExpiresAt);
        runInAction(() => { this.otpCountdown = remaining; });
        if (remaining <= 0) return;
        this._countdownIntervalId = setInterval(() => {
            const remaining = calculateRemainingSeconds(this.otpExpiresAt);
            runInAction(() => { this.otpCountdown = remaining; });
            if (remaining <= 0) this.stopCountdownTimer();
        }, 1000);
    }

    private stopCountdownTimer() {
        if (this._countdownIntervalId) {
            clearInterval(this._countdownIntervalId);
            this._countdownIntervalId = null;
        }
    }

    dispose() {
        this.stopCountdownTimer();
    }
    //#endregion

    //#region Verify OTP
    async verifyOtp(): Promise<void> {
        if (!this.form.validateForm()) return;
        try {
            runInAction(() => { this.isVerifying = true; });

            const res = await verify2faOtp({
                otpSessionId: this.otpSessionId,
                otp: this.otpField.value.trim(),
            });

            if (res.isError()) {
                errorToast(res.error.message, { description: res.error.description });
                return;
            }

            // Complete session setup now that OTP is verified
            this.sessionStore.updateSession({
                currentUser: this.currentUser,
                authToken: this.authToken,
            });
            saveAuthDetails({
                authToken: this.authToken,
                userType: this.userType,
                rememberMe: this.rememberMe,
            });

            successToast(this.t("commonLogin.success", { ns: authNamespace }));
            this.navigate(this.redirectPath, { replace: true });
        } catch (error) {
            logger.error("2FA OTP verification failed", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isVerifying = false; });
        }
    }
    //#endregion

    //#region Resend OTP (same channel)
    async resendOtp(): Promise<void> {
        try {
            runInAction(() => { this.isResending = true; });

            const res = await resend2faOtp({ otpSessionId: this.otpSessionId });

            if (res.isError()) {
                errorToast(res.error.message, { description: res.error.description });
                return;
            }

            runInAction(() => {
                this.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);
            });
            this.startCountdownTimer();
            this.otpField.set("");
            successToast(`OTP resent via ${this.selectedChannel.toUpperCase()}`);
        } catch (error) {
            logger.error("2FA resend OTP failed", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isResending = false; });
        }
    }
    //#endregion

    //#region Switch Channel (calls initiate again)
    async switchChannel(channelType: TwoFaChannel): Promise<void> {
        try {
            runInAction(() => { this.isResending = true; });

            const res = await initiate2fa({
                recipient: this.recipient,
                userType: this.userType.value,
                channelType,
            });

            if (res.isError()) {
                errorToast(res.error.message, { description: res.error.description });
                return;
            }

            runInAction(() => {
                this.otpSessionId = res.data!.otpSessionId;
                this.selectedChannel = channelType;
                this.otpExpiresAt = new Date(Date.now() + OTP_EXPIRY_SECONDS * 1000);
            });
            this.startCountdownTimer();

            this.otpField.set("");
            successToast(`OTP sent via ${channelType.toUpperCase()}`);
        } catch (error) {
            logger.error("2FA switch channel failed", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isResending = false; });
        }
    }
    //#endregion
}
//#endregion
