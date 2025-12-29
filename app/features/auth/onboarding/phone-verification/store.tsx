import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getPhoneVerificationConfig, initiateVerification, resendVerificationOtp, verifyOtp } from "@/domain/auth/services/identity-verification-service";
import type { InitVerificationRes, PhoneVerificationConfig } from "@/domain/common/models/identity-verification-models";
import type { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { VerificationIntent } from "@/domain/common/models/verification-intent";
import { buildOtpValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { OnboardingStore } from "../store";

//#region Context, Hooks and Types
export const PhoneVerificationContext = createContext<PhoneVerificationStore | null>(null);
export const usePhoneVerificationStore = () => {
    const store = useContext(PhoneVerificationContext);
    if (!store) {
        throw new Error("usePhoneVerificationStore must be used within PhoneVerificationContext.Provider");
    }
    return store;
};

export type PhoneVerificationStep = "INIT" | "OTP_INPUT";
//#endregion

//#region Store
export class PhoneVerificationStore {

    parentStore: OnboardingStore;

    // Form Controllers
    phoneForm = new FieldsController();
    otpForm = new FieldsController();

    // Fields
    phoneField!: FieldState<string>;
    otpField!: FieldState<string>;

    // State
    step: PhoneVerificationStep = "INIT";
    _initVerificationRes: InitVerificationRes | null = null;
    initDataState: DataState<PhoneVerificationConfig> = DataState.init();
    sendOtpState: DataState<void> = DataState.init();
    verifyState: DataState<void> = DataState.init();
    resendState: DataState<void> = DataState.init();

    constructor({ parentStore }: { parentStore: OnboardingStore }) {
        this.parentStore = parentStore;

        makeObservable(this, {
            step: observable,
            initDataState: observable.ref,
            sendOtpState: observable.ref,
            verifyState: observable.ref,
            resendState: observable.ref,
        });

        this.initFields();
    }

    //#region Lifecycle Methods
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {

    }
    //#endregion Lifecycle Methods



    //#region Common Getters
    get actor() {
        return this.parentStore.sessionStore.currentUser;
    }

    get t() {
        return this.parentStore.t;
    }

    get initData() {
        return this.initDataState.value!;
    }

    get isSingleChannel() {
        const hasDefault = Boolean(this.initData.defaultPhoneOtpChannel);
        const hasOnlyOne = this.initData.phoneOtpChannels.length === 1;
        return hasDefault || hasOnlyOne;
    }

    get initVerificationRes() {
        return this._initVerificationRes!;
    }
    //#endregion


    //#region Init Form Fields
    private initFields() {
        this.phoneField = this.phoneForm.field<string>("phone", (this.actor.phone || ""), {
            validator: buildPhoneValidator({ label: this.t("fields.phone.label") })
        });
        this.otpField = this.phoneForm.field<string>("otp", "");
    }

    private updateValidators() {
        this.otpField.validator = buildOtpValidator({
            label: this.t("fields.otp.label"),
            length: this.initData.codeLength,
        });
    }
    //#endregion


    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const initData = (await getPhoneVerificationConfig()).getOrThrow();
            runInAction(() => {
                this.initDataState = DataState.data(initData);
            });
            this.updateValidators();
        }
        catch (error) {
            logger.error("Failed to load init data", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Send and Resent OTP
    async sendOtp({ phoneOtpChannel }: { phoneOtpChannel: PhoneOtpChannel }) {
        try {
            runInAction(() => {
                this.sendOtpState = DataState.loading();
            });
            const sendResult = (await initiateVerification({
                userType: this.actor.userType,
                staffId: this.actor.userType.isStaff ? this.actor.userId : undefined,
                patientId: this.actor.userType.isPatient ? this.actor.userId : undefined,
                phone: this.phoneField.value,
                phoneOtpChannel: phoneOtpChannel,
                intent: VerificationIntent.PHONE_VERIFICATION,
            })).getOrThrow();
            this._initVerificationRes = sendResult;
            runInAction(() => {
                this.sendOtpState = DataState.data(undefined);
                this.step = "OTP_INPUT";
            });
        }
        catch (error) {
            logger.error("Failed to send OTP", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.sendOtpState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Verify OTP
    async verifyOtp() {
        if (!this._initVerificationRes) {
            logger.error("verifying otp without init verification result");
            return;
        }
        if (!this.otpForm.isValid) {
            return;
        }
        try {
            runInAction(() => {
                this.verifyState = DataState.loading();
            });
            const verifyResult = (await verifyOtp({
                verificationId: this.initVerificationRes.verificationId,
                code: this.otpField.value,
            })).getOrThrow();
            runInAction(() => {
                this.verifyState = DataState.data(undefined);
            });
            this.onVerificationCompleted();
        }
        catch (error) {
            logger.error("Failed to verify OTP", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.verifyState = DataState.error(appError);
            });
        }
    }


    private onVerificationCompleted() {
        //TODO: Handle Verification Completed
    }
    //#endregion


    //#region Resend Otp
    async resendOtp({ newChannel }: { newChannel?: PhoneOtpChannel } = {}) {
        if (!this._initVerificationRes) {
            logger.error("resending otp without init verification result");
            return;
        }
        try {
            runInAction(() => {
                this.resendState = DataState.loading();
            });
            const resendResult = (await resendVerificationOtp({
                verificationId: this.initVerificationRes.verificationId,
                newChannel: newChannel
            })).getOrThrow();
            this._initVerificationRes = resendResult;
            runInAction(() => {
                this.resendState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to resend OTP", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.resendState = DataState.error(appError);
            });
        }
    }
    //#endregion

}
//#endregion
