import { makeObservable, observable, action, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { 
    initiatePasswordReset, 
    resendPasswordResetOtp, 
    verifyPasswordResetOtp, 
    resetPassword 
} from "@/domain/auth/services/forgot-password-service";
import { toast } from "@/ui/components/toast";
import type { OtpChannel } from "@/domain/auth/models/verification-models";
import { FieldState } from "@/ui/forms/field-state";
import { UserType } from "@/domain/common/models/user-type";
import { getIdentifierType } from "@/core/utils/identifier-util";
import { FieldsController } from "@/ui/forms/fields-controller";
import { buildPatientIdentifierValidator, buildLoginPasswordValidator } from "@/domain/validation/auth-validators";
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
    verificationId: number | null = null;
    maskedIdentifier: string = "";
    activeChannel: OtpChannel | null = null;
    facilityId: number = 1;
    t: TFunction;

    constructor({ t }: { t: TFunction }) {
        this.t = t;
        
        makeObservable(this, {
            step: observable,
            isMobile: observable,
            isLoading: observable,
            maskedIdentifier: observable,
            activeChannel: observable,
            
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

    private initFields() {
        this.identifierField = this.form.field<string>("identifier", "", {
            validator: buildPatientIdentifierValidator({ t: this.t })
        });
        
        this.otpField = this.form.field<string>("otp", "", {
            validator: (val) => !val ? this.t("validations.required", { ns: authNamespace, defaultValue: "Required" }) : null
        });

        this.newPasswordField = this.form.field<string>("newPassword", "", {
            validator: buildLoginPasswordValidator({ t: this.t })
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
            // It's email, auto-initiate
            const req = {
                facilityId: this.facilityId,
                userType: UserType.PATIENT,
                email: value
            };
            
            try {
                const res = await initiatePasswordReset(req);
                runInAction(() => {
                    this.isLoading = false;
                    if (res.isData() && res.data) {
                        const data = res.data;
                        this.verificationId = data.verificationId;
                        this.maskedIdentifier = data.maskedIdentifier;
                        this.activeChannel = "EMAIL";
                        this.step = "OTP_INPUT";
                        toast.success(this.t("forgotPassword.otpSentEmail", { ns: authNamespace, defaultValue: "OTP sent to your email" }));
                    } else if (res.isError()) {
                         this.identifierField.error = res.error?.message || "Failed to send OTP";
                         toast.error(res.error?.message || "Failed to send OTP");
                    }
                });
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
        
        const req = {
            facilityId: this.facilityId,
            userType: UserType.PATIENT,
            phone: this.identifierField.value,
            otpChannel: method
        };
        
        try {
            const res = await initiatePasswordReset(req);
            runInAction(() => {
                this.isLoading = false;
                if (res.isData() && res.data) {
                    const data = res.data;
                    this.verificationId = data.verificationId;
                    this.maskedIdentifier = data.maskedIdentifier;
                    this.activeChannel = method;
                    this.step = "OTP_INPUT";
                    toast.success(this.t(`forgotPassword.otpSent${method}`, { ns: authNamespace, defaultValue: `OTP sent via ${method}` }));
                } else if (res.isError()) {
                     toast.error(res.error?.message || "Failed to send OTP");
                }
            });
        } catch (err: any) {
             runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    async resendOtp() {
        if (!this.verificationId) return;

        runInAction(() => this.isLoading = true);
        
         const req = {
            facilityId: this.facilityId,
            verificationId: this.verificationId,
        };
        
        try {
            const res = await resendPasswordResetOtp(req);
             runInAction(() => {
                this.isLoading = false;
                if (res.isData() && res.data) {
                     const data = res.data;
                     this.verificationId = data.verificationId;
                     this.maskedIdentifier = data.maskedIdentifier;
                     toast.success(this.t("forgotPassword.otpResent", { ns: authNamespace, defaultValue: "OTP resent successfully" }));
                } else if (res.isError()) {
                     toast.error(res.error?.message || "Failed to resend OTP");
                }
            });
        } catch (err: any) {
             runInAction(() => {
                this.isLoading = false;
                toast.error(err.message || "Something went wrong");
            });
        }
    }

    async verifyOtp() {
        if (!this.verificationId) return;
        
        if (!this.otpField.value) {
             this.otpField.validate();
             return;
        }

        runInAction(() => this.isLoading = true);
        
        const req = {
            facilityId: this.facilityId,
            verificationId: this.verificationId,
            code: this.otpField.value,
            maxAttempts: 3
        };

        try {
            const res = await verifyPasswordResetOtp(req);
            runInAction(() => {
                this.isLoading = false;
                if (res.isData() && res.data && res.data.success) {
                    this.step = "RESET_PASSWORD";
                    toast.success(this.t("forgotPassword.otpVerified", { ns: authNamespace, defaultValue: "OTP verified" }));
                } else if (res.isError()) {
                    this.otpField.error = res.error?.message || "Invalid OTP";
                    toast.error(res.error?.message || "Invalid OTP");
                } else {
                     this.otpField.error = "Invalid OTP";
                     toast.error("Invalid OTP");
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
        if (!this.verificationId) return;

        runInAction(() => this.isLoading = true);
        
        const req = {
            facilityId: this.facilityId,
            verificationId: this.verificationId,
            newPassword: this.newPasswordField.value
        };

        try {
            const res = await resetPassword(req);
             runInAction(() => {
                this.isLoading = false;
                if (res.isData()) {
                    this.step = "SUCCESS";
                    toast.success(this.t("forgotPassword.passwordResetSuccess", { ns: authNamespace, defaultValue: "Password reset successfully" }));
                } else if (res.isError()) {
                     this.newPasswordField.error = res.error?.message || "Failed to reset password";
                    toast.error(res.error?.message || "Failed to reset password");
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
        this.verificationId = null;
        this.newPasswordField.reset("");
        this.confirmPasswordField.reset("");
    }

    reset() {
        this.step = "IDENTIFIER_INPUT";
        this.identifierField.reset("");
        this.otpField.reset("");
        this.newPasswordField.reset("");
        this.confirmPasswordField.reset("");
        this.activeChannel = null;
        this.verificationId = null;
        this.isMobile = false;
    }
}

export const ForgotPasswordContext = createContext<ForgotPasswordStore | null>(null);

export const useForgotPasswordStore = () => {
    const store = useContext(ForgotPasswordContext);
    if (!store) {
        throw new Error("useForgotPasswordStore must be used within ForgotPasswordContext");
    }
    return store;
};
