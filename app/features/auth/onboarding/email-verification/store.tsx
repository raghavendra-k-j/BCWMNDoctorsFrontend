import { toAppError } from "@/core/error/app-error-factory";
import { appEnv } from "@/core/config/app-env";
import { logger } from "@/core/utils/logger";
import { initiateVerification, resendVerificationOtp, verifyOtp } from "@/domain/auth/services/identity-verification-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildEmailValidator, buildOtpValidator } from "@/domain/validation/common-validations";
import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { toast } from "@/ui/components/toast";
import type { OnboardingStore } from "../store";
import type { InitVerificationRes } from "@/domain/common/models/identity-verification-models";

//#region Context, Hooks and Types
export const EmailVerificationContext = createContext<EmailVerificationStore | null>(null);
export const useEmailVerificationStore = () => {
    const store = useContext(EmailVerificationContext);
    if (!store) {
        throw new Error("useEmailVerificationStore must be used within EmailVerificationContext.Provider");
    }
    return store;
};

export type EmailVerificationStep = "INIT" | "OTP_INPUT" | "SUCCESS";
//#endregion

//#region Store
export class EmailVerificationStore {

    parentStore: OnboardingStore;
    
    // Form Controller
    form = new FieldsController();
    
    // Fields
    emailField!: FieldState<string>;
    otpField!: FieldState<string>;
    
    // State
    step: EmailVerificationStep = "INIT";
    initState: DataState<void> = DataState.init();
    verifyState: DataState<void> = DataState.init();
    resendState: DataState<void> = DataState.init();
    
    verificationId: string | null = null;
    maskedEmail: string | null = null;
    
    // Mode: verify existing email, add new, or change
    isAddingNewEmail: boolean = false;

    constructor({ parentStore }: { parentStore: OnboardingStore }) {
        this.parentStore = parentStore;
        
        makeObservable(this, {
            step: observable,
            initState: observable.ref,
            verifyState: observable.ref,
            resendState: observable.ref,
            verificationId: observable,
            maskedEmail: observable,
            isAddingNewEmail: observable,
            
            initializeVerification: action,
            verifyOtp: action,
            resendOtp: action,
            setAddingNewEmail: action,
        });
        
        this.initFields();
    }

    private initFields() {
        // Pre-fill with existing email if available
        const existingEmail = this.parentStore.actor.email || "";
        
        this.emailField = this.form.field<string>("email", existingEmail, {
            validator: buildEmailValidator({ label: "Email" })
        });
        
        this.otpField = this.form.field<string>("otp", "", {
            validator: buildOtpValidator()
        });
        
        // If no existing email, we're adding a new one
        this.isAddingNewEmail = !existingEmail;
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

    get hasExistingEmail() {
        return !!this.actor.email;
    }

    get displayEmail() {
        // If in OTP step, show masked email from response
        if (this.step === "OTP_INPUT" && this.maskedEmail) {
            return this.maskedEmail;
        }
        // Otherwise show the email field value
        return this.emailField.value;
    }

    setAddingNewEmail(value: boolean) {
        this.isAddingNewEmail = value;
        if (!value && this.actor.email) {
            this.emailField.reset(this.actor.email);
        }
    }

    get canSkip(): boolean {
        return this.parentStore.canSkipCurrentStep;
    }

    skip() {
        this.parentStore.skipCurrentStep();
    }

    //#region Initialize Verification
    async initializeVerification() {
        // Validate email field
        this.emailField.validate();
        if (this.emailField.hasError) return;

        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });

            const userType = this.actor.isStaff ? UserType.STAFF : UserType.PATIENT;
            const result = await initiateVerification({
                facilityId: this.facilityId,
                userType: userType,
                staffId: this.actor.isStaff ? Number(this.actor.userId) : null,
                patientId: this.actor.isPatient ? Number(this.actor.userId) : null,
                intent: "EMAIL_VERIFICATION",
                email: this.emailField.value,
                phone: null,
                phoneOtpChannel: null,
            });

            const data = result.getOrThrow();
            this.handleInitSuccess(data);
            
            runInAction(() => {
                this.initState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("initializeVerification error:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
            });
            toast.error(appError.message);
        }
    }

    private handleInitSuccess(data: InitVerificationRes) {
        runInAction(() => {
            this.verificationId = data.verificationId;
            this.maskedEmail = data.maskedEmail;
            this.step = "OTP_INPUT";
        });
        toast.success("Verification code sent to your email");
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
            
            toast.success("Email verified successfully!");
            
            // Move to next onboarding step after a short delay
            setTimeout(() => {
                this.parentStore.onboardingStatus.contactVerificationStatus.emailVerified = true;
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
    async resendOtp() {
        if (!this.verificationId) return;

        try {
            runInAction(() => {
                this.resendState = DataState.loading();
            });

            const result = await resendVerificationOtp({
                verificationId: this.verificationId,
                newChannel: null, // Email doesn't have channels
            });

            const data = result.getOrThrow();
            
            runInAction(() => {
                this.verificationId = data.verificationId;
                this.maskedEmail = data.maskedEmail;
                this.resendState = DataState.data(undefined);
            });
            
            toast.success("Verification code resent to your email");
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
            this.maskedEmail = null;
        });
    }
    //#endregion

}
//#endregion
