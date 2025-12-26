import { toAppError } from "@/core/error/app-error-factory";
import { appEnv } from "@/core/config/app-env";
import { logger } from "@/core/utils/logger";
import { initiateVerification, resendVerificationOtp, verifyOtp } from "@/domain/auth/services/identity-verification-service";
import { PhoneOtpChannel } from "@/domain/common/models/phone-otp-channel";
import { UserType } from "@/domain/common/models/user-type";
import { buildOtpValidator, buildPhoneValidator } from "@/domain/validation/common-validations";
import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { toast } from "@/ui/components/toast";
import type { OnboardingStore } from "../store";
import type { InitVerificationRes } from "@/domain/common/models/identity-verification-models";

//#region Context, Hooks and Types
export const PhoneVerificationContext = createContext<PhoneVerificationStore | null>(null);
export const usePhoneVerificationStore = () => {
    const store = useContext(PhoneVerificationContext);
    if (!store) {
        throw new Error("usePhoneVerificationStore must be used within PhoneVerificationContext.Provider");
    }
    return store;
};

export type PhoneVerificationStep = "INIT" | "OTP_INPUT" | "SUCCESS";
//#endregion

//#region Store
export class PhoneVerificationStore {

    parentStore: OnboardingStore;
    
    // Form Controller
    form = new FieldsController();
    
    // Fields
    phoneField!: FieldState<string>;
    otpField!: FieldState<string>;
    
    // State
    step: PhoneVerificationStep = "INIT";
    initState: DataState<void> = DataState.init();
    verifyState: DataState<void> = DataState.init();
    resendState: DataState<void> = DataState.init();
    
    verificationId: string | null = null;
    maskedPhone: string | null = null;
    selectedChannel: PhoneOtpChannel = PhoneOtpChannel.SMS;
    
    // Mode: verify existing phone, add new, or change
    isAddingNewPhone: boolean = false;

    constructor({ parentStore }: { parentStore: OnboardingStore }) {
        this.parentStore = parentStore;
        
        makeObservable(this, {
            step: observable,
            initState: observable.ref,
            verifyState: observable.ref,
            resendState: observable.ref,
            verificationId: observable,
            maskedPhone: observable,
            selectedChannel: observable.ref,
            isAddingNewPhone: observable,
            
            sendCode: action,
            verifyOtp: action,
            resendOtp: action,
            setAddingNewPhone: action,
            setChannel: action,
            goBack: action,
        });
        
        this.initFields();
    }

    private initFields() {
        // Pre-fill with existing phone if available
        const existingPhone = this.parentStore.actor.phone || "";
        
        this.phoneField = this.form.field<string>("phone", existingPhone, {
            validator: buildPhoneValidator({ label: "Phone number" })
        });
        
        this.otpField = this.form.field<string>("otp", "", {
            validator: buildOtpValidator()
        });
        
        // If no existing phone, we're adding a new one
        this.isAddingNewPhone = !existingPhone;
    }

    get actor() {
        return this.parentStore.actor;
    }

    get facilityId() {
        return appEnv.facilityId;
    }

    get isLoading() {
        return this.initState.isLoading || this.verifyState.isLoading;
    }

    get isResending() {
        return this.resendState.isLoading;
    }

    get hasExistingPhone() {
        return !!this.actor.phone;
    }

    get displayPhone() {
        // If in OTP step, show masked phone from response
        if (this.step === "OTP_INPUT" && this.maskedPhone) {
            return this.maskedPhone;
        }
        // Otherwise show the phone field value
        return this.phoneField.value;
    }

    setAddingNewPhone(value: boolean) {
        this.isAddingNewPhone = value;
        if (!value && this.actor.phone) {
            this.phoneField.reset(this.actor.phone);
        }
    }

    get canSkip(): boolean {
        return this.parentStore.canSkipCurrentStep;
    }

    skip() {
        this.parentStore.skipCurrentStep();
    }

    setChannel(channel: PhoneOtpChannel) {
        this.selectedChannel = channel;
    }

    //#region Send Code
    async sendCode(channel: PhoneOtpChannel) {
        // Validate phone field
        this.phoneField.validate();
        if (this.phoneField.hasError) return;

        try {
            runInAction(() => {
                this.selectedChannel = channel;
                this.initState = DataState.loading();
            });

            const userType = this.actor.isStaff ? UserType.STAFF : UserType.PATIENT;
            const result = await initiateVerification({
                facilityId: this.facilityId,
                userType: userType,
                staffId: this.actor.isStaff ? Number(this.actor.userId) : null,
                patientId: this.actor.isPatient ? Number(this.actor.userId) : null,
                intent: "PHONE_VERIFICATION",
                email: null,
                phone: this.phoneField.value,
                phoneOtpChannel: channel,
            });

            const data = result.getOrThrow();
            this.handleInitSuccess(data, channel);
            
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("sendCode error:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }

    private handleInitSuccess(data: InitVerificationRes, channel: PhoneOtpChannel) {
        runInAction(() => {
            this.verificationId = data.verificationId;
            this.maskedPhone = data.maskedPhone;
            this.step = "OTP_INPUT";
        });
        
        const channelLabel = channel === PhoneOtpChannel.WHATSAPP ? "WhatsApp" : "SMS";
        toast.success(`Verification code sent via ${channelLabel}`);
    }
    //#endregion

    //#region Verify OTP
    async verifyOtp() {
        this.otpField.validate();
        if (this.otpField.hasError) return;

        try {
            runInAction(() => {
                this.verifyState = DataState.loading();
            });

            await verifyOtp({
                verificationId: this.verificationId!,
                code: this.otpField.value,
            });

            runInAction(() => {
                this.verifyState = DataState.data(undefined);
                this.step = "SUCCESS";
            });
            
            toast.success("Phone verified successfully!");
            
            // Move to next onboarding step after a short delay
            setTimeout(() => {
                this.parentStore.onboardingStatus.contactVerificationStatus.phoneVerified = true;
                this.parentStore.computeOnboardingStepFromStatus();
            }, 1500);
        }
        catch (error) {
            logger.error("verifyOtp error:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.verifyState = DataState.error(appError);
                this.otpField.error = appError.message;
            });
            toast.error(appError.message);
        }
    }
    //#endregion

    //#region Resend OTP
    async resendOtp(channel: PhoneOtpChannel) {
        if (!this.verificationId) return;

        try {
            runInAction(() => {
                this.resendState = DataState.loading();
                this.selectedChannel = channel;
            });

            const result = await resendVerificationOtp({
                verificationId: this.verificationId,
                newChannel: channel,
            });

            const data = result.getOrThrow();
            
            runInAction(() => {
                this.verificationId = data.verificationId;
                this.maskedPhone = data.maskedPhone;
                this.resendState = DataState.data(undefined);
            });
            
            const channelLabel = channel === PhoneOtpChannel.WHATSAPP ? "WhatsApp" : "SMS";
            toast.success(`Verification code resent via ${channelLabel}`);
        }
        catch (error) {
            logger.error("resendOtp error:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.resendState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }
    //#endregion

    //#region Go Back
    goBack() {
        runInAction(() => {
            this.step = "INIT";
            this.otpField.reset("");
            this.verificationId = null;
            this.maskedPhone = null;
        });
    }
    //#endregion

}
//#endregion
