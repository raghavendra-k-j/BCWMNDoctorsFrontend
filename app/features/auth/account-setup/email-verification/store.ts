import { buildEmailValidator, buildOtpValidator } from "@/domain/validation/common-validations";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { toast } from "@/ui/components/toast";
import type { AccountSetupStore } from "../store";
import type { TFunction } from "i18next";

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
    form = new FieldsController();
    
    // Fields
    emailField!: FieldState<string>;
    otpField!: FieldState<string>;
    
    // State
    step: EmailVerificationStep = "INIT";
    isLoading: boolean = false;
    isResending: boolean = false;
    
    maskedEmail: string | null = null;
    
    // Mode: verify existing email, add new, or change
    isAddingNewEmail: boolean = false;

    constructor({ accountSetupStore, t }: EmailVerificationStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        
        makeObservable(this, {
            step: observable,
            isLoading: observable,
            isResending: observable,
            maskedEmail: observable,
            isAddingNewEmail: observable,
            
            sendVerificationCode: action,
            verifyOtp: action,
            resendOtp: action,
            setAddingNewEmail: action,
            goBack: action,
        });
        
        this.initFields();
    }

    //#region Lifecycle
    mount() {
        // Nothing to do on mount
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        // Pre-fill with existing email if available
        const existingEmail = this.currentUser.email || "";
        
        this.emailField = this.form.field<string>("email", existingEmail, {
            validator: buildEmailValidator({ label: this.t("labels.email") })
        });
        
        this.otpField = this.form.field<string>("otp", "", {
            validator: buildOtpValidator()
        });
        
        // If no existing email, we're adding a new one
        this.isAddingNewEmail = !existingEmail;
    }
    //#endregion

    //#region Getters
    get currentUser() {
        return this.accountSetupStore.sessionStore.currentUser;
    }

    get hasExistingEmail() {
        return !!this.currentUser.email;
    }

    get displayEmail() {
        // If in OTP step, show masked email
        if (this.step === "OTP_INPUT" && this.maskedEmail) {
            return this.maskedEmail;
        }
        // Otherwise show the email field value
        return this.emailField.value;
    }
    //#endregion

    //#region Actions
    setAddingNewEmail(value: boolean) {
        this.isAddingNewEmail = value;
        if (!value && this.currentUser.email) {
            this.emailField.reset(this.currentUser.email);
        }
    }

    goBack() {
        runInAction(() => {
            this.step = "INIT";
            this.otpField.reset("");
            this.maskedEmail = null;
        });
    }
    //#endregion

    //#region Send Verification Code
    async sendVerificationCode() {
        // Validate email field
        this.emailField.validate();
        if (this.emailField.hasError) return;

        runInAction(() => {
            this.isLoading = true;
        });

        // TODO: Implement API call to send verification code
        // For now, just simulate the flow
        setTimeout(() => {
            runInAction(() => {
                this.isLoading = false;
                this.maskedEmail = this.maskEmail(this.emailField.value);
                this.step = "OTP_INPUT";
            });
            toast.success("Verification code sent to your email");
        }, 1000);
    }
    //#endregion

    //#region Verify OTP
    async verifyOtp() {
        this.otpField.validate();
        if (this.otpField.hasError) return;

        runInAction(() => {
            this.isLoading = true;
        });

        // TODO: Implement API call to verify OTP
        // For now, just simulate the flow
        setTimeout(() => {
            runInAction(() => {
                this.isLoading = false;
                this.step = "SUCCESS";
            });
            toast.success("Email verified successfully!");
            
            // Reload account setup status after delay
            setTimeout(() => {
                this.accountSetupStore.loadInitData();
            }, 1500);
        }, 1000);
    }
    //#endregion

    //#region Resend OTP
    async resendOtp() {
        runInAction(() => {
            this.isResending = true;
        });

        // TODO: Implement API call to resend OTP
        // For now, just simulate the flow
        setTimeout(() => {
            runInAction(() => {
                this.isResending = false;
            });
            toast.success("Verification code resent to your email");
        }, 1000);
    }
    //#endregion

    //#region Helpers
    private maskEmail(email: string): string {
        const [localPart, domain] = email.split("@");
        if (!domain) return email;
        
        const maskedLocal = localPart.length > 2 
            ? localPart[0] + "***" + localPart[localPart.length - 1]
            : localPart[0] + "***";
        
        return `${maskedLocal}@${domain}`;
    }
    //#endregion
}
//#endregion
