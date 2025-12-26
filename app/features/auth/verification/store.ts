import { action, makeObservable, observable, runInAction, computed } from "mobx";
import type { TFunction } from "i18next";
import type { NavigateFunction } from "react-router";
import { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import { 
    initiateEmailVerification, 
    confirmEmailVerification, 
    initiatePhoneVerification, 
    confirmPhoneVerification 
} from "@/domain/auth/services/auth-service";
import type { OtpChannel } from "@/domain/auth/models/verification-models";
import { toast } from "@/ui/components/toast";
import { authNamespace } from "@/i18n/namespaces";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";

export type VerificationMode = 'email' | 'phone';
export type PhoneVerificationMethod = 'sms' | 'whatsapp';

export class VerificationStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    // Form controller
    form = new FieldsController();

    // Form fields
    emailField!: FieldState<string>;
    phoneField!: FieldState<string>;
    otpField!: FieldState<string>;

    // Flags (These would typically come from backend config or user status)
    isEmailVerificationEnabled = true;
    isEmailVerificationRequired = true;
    isPhoneVerificationEnabled = true;
    isPhoneVerificationRequired = true;

    // Logic States
    emailVerified = false;
    phoneVerified = false;
    verificationId: number | null = null;

    // UI States
    emailState: DataState<void> = DataState.init();
    phoneState: DataState<void> = DataState.init();
    otpState: DataState<void> = DataState.init();
    
    // OTP Handling
    showOtpInput = false;
    activeMode: VerificationMode | null = null;

    constructor({ sessionStore, navigate, t }: { sessionStore: SessionStore; navigate: NavigateFunction; t: TFunction }) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        makeObservable(this, {
            emailVerified: observable,
            phoneVerified: observable,
            verificationId: observable,
            emailState: observable.ref,
            phoneState: observable.ref,
            otpState: observable.ref,
            showOtpInput: observable,
            activeMode: observable,
            
            isVerificationComplete: computed,
            canProceed: computed,
            
            init: action,
            sendEmailVerification: action,
            sendPhoneVerification: action,
            verifyOtp: action,
            closeOtp: action,
            proceed: action,
        });

        this.initFields();
    }

    private initFields() {
        this.emailField = this.form.field<string>("email", "", {
            validator: (val) => {
                if (!val) return this.t("validations.required", { ns: authNamespace, defaultValue: "Required" });
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(val)) return this.t("validations.validEmail", { ns: authNamespace, defaultValue: "Invalid email" });
                return null;
            }
        });

        this.phoneField = this.form.field<string>("phone", "", {
            validator: (val) => {
                if (!val) return this.t("validations.required", { ns: authNamespace, defaultValue: "Required" });
                const phoneRegex = /^[\d\s\-\+\(\)]+$/;
                const digitCount = val.replace(/\D/g, '').length;
                if (!phoneRegex.test(val) || digitCount < 7) {
                    return this.t("validations.validPhone", { ns: authNamespace, defaultValue: "Invalid phone number" });
                }
                return null;
            }
        });

        this.otpField = this.form.field<string>("otp", "", {
            validator: (val) => {
                if (!val) return this.t("validations.required", { ns: authNamespace, defaultValue: "Required" });
                if (val.length < 4) return this.t("validations.otpLength", { ns: authNamespace, defaultValue: "OTP must be at least 4 digits" });
                return null;
            }
        });
    }

    get isVerificationComplete(): boolean {
        // Check if all required verifications are complete
        const emailComplete = !this.isEmailVerificationRequired || this.emailVerified;
        const phoneComplete = !this.isPhoneVerificationRequired || this.phoneVerified;
        return emailComplete && phoneComplete;
    }

    get canProceed(): boolean {
        // User can proceed if either:
        // 1. All required verifications are complete
        // 2. At least one optional verification is complete
        return this.isVerificationComplete || this.emailVerified || this.phoneVerified;
    }

    init() {
        // Hydrate status from session user
        const user = this.sessionStore.currentUser;
        if (user) {
            // Need to cast to specific user types to access verification fields
             if (user.isStaff) {
                const staff = user as any;
                this.emailVerified = staff.isEmailVerified;
                this.phoneVerified = staff.isPhoneVerified;
                this.emailField.set(staff.email || "");
                this.phoneField.set(staff.phoneNumber || "");
            } else if (user.isPatient) {
                const patient = user as any;
                this.emailVerified = patient.isEmailVerified;
                this.phoneVerified = patient.isPhoneVerified;
                this.emailField.set(patient.email || "");
                this.phoneField.set(patient.phoneNumber || "");
            }
        }
    }

    async sendEmailVerification() {
        if (this.emailVerified) return;
        
        this.emailField.validate();
        if (this.emailField.hasError) return;

        const user = this.sessionStore.currentUser;
        if (!user) return;

        let toastId;
        try {
            runInAction(() => {
                this.emailState = DataState.loading();
                this.activeMode = 'email';
            });
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));
            
            const req = {
                facilityId: 1, // TODO: Get from context or session
                userType: user.userType.value,
                userId: user.userId,
                email: this.emailField.value
            };

            const response = await initiateEmailVerification(req);

            if (response.isError()) {
                throw response.error;
            }

            runInAction(() => {
                this.emailState = DataState.data(undefined);
                this.verificationId = response.data!.verificationId;
                this.showOtpInput = true;
            });
            toast.success(this.t("verification.email.sent", { ns: authNamespace, email: this.emailField.value }), { id: toastId });
        } catch (err: any) {
            runInAction(() => this.emailState = DataState.error(err));
            toast.error(err.message || "Failed to send verification email", { id: toastId });
        }
    }

    async sendPhoneVerification(method: PhoneVerificationMethod) {
        if (this.phoneVerified) return;

        this.phoneField.validate();
        if (this.phoneField.hasError) return;

        const user = this.sessionStore.currentUser;
        if (!user) return;

        let toastId;
        try {
            runInAction(() => {
                this.phoneState = DataState.loading();
                this.activeMode = 'phone';
            });
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));

             const channel: OtpChannel = method === 'whatsapp' ? 'WHATSAPP' : 'SMS';
             const req = {
                facilityId: 1, // TODO: Get from context or session
                userType: user.userType.value,
                userId: user.userId,
                channel: channel,
                phoneNumber: this.phoneField.value
            };

            const response = await initiatePhoneVerification(req);

            if (response.isError()) {
                throw response.error;
            }

            runInAction(() => {
                this.phoneState = DataState.data(undefined);
                this.verificationId = response.data!.verificationId;
                this.showOtpInput = true;
            });
             toast.success(this.t("verification.phone.sent", { ns: authNamespace, phone: this.phoneField.value }), { id: toastId });
        } catch (err: any) {
            runInAction(() => this.phoneState = DataState.error(err));
            toast.error(err.message || "Failed to send OTP", { id: toastId });
        }
    }

    closeOtp() {
        this.showOtpInput = false;
        this.otpField.reset("");
        this.activeMode = null;
        this.verificationId = null;
    }

    async verifyOtp() {
        if (!this.verificationId || !this.activeMode) return;
        
        this.otpField.validate();
        if (this.otpField.hasError) return;
        
        const user = this.sessionStore.currentUser;
        if (!user) return;

        let toastId;
        try {
            runInAction(() => this.otpState = DataState.loading());
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));

            let success = false;

            if (this.activeMode === 'email') {
                const res = await confirmEmailVerification({
                    facilityId: 1,
                    verificationId: this.verificationId,
                    code: this.otpField.value,
                    userType: user.userType.value,
                    userId: user.userId,
                    maxAttempts: 3
                });
                if (res.isData()) success = res.data!.success;
                else throw res.error;
            } else {
                 const res = await confirmPhoneVerification({
                    facilityId: 1,
                    verificationId: this.verificationId,
                    code: this.otpField.value,
                    userType: user.userType.value,
                    userId: user.userId,
                    maxAttempts: 3
                });
                if (res.isData()) success = res.data!.success;
                else throw res.error;
            }

            if (success) {
                runInAction(() => {
                    this.otpState = DataState.data(undefined);
                    if (this.activeMode === 'email') {
                        this.emailVerified = true;
                    } else if (this.activeMode === 'phone') {
                        this.phoneVerified = true;
                    }
                    this.closeOtp();
                });
                toast.success(this.t("verification.status.verified", { ns: authNamespace }), { id: toastId });
                
                // TODO: Trigger a reload of 'me' to update status in session
                // await this.sessionStore.refetchMe(); 
            } else {
                throw new Error("Verification failed");
            }
        } catch (err: any) {
            runInAction(() => this.otpState = DataState.error(err));
            this.otpField.error = err.message || "Invalid OTP";
            toast.error(err.message || "Invalid OTP", { id: toastId });
        }
    }

    proceed() {
        // Redirect based on user type and verification completion
        const user = this.sessionStore.currentUser;
        if (!user) return;

        // TODO: Check onboarding status to determine next step
        // For now, simple routing based on user type
        if (user.isStaff) {
            const staff = user as any;
            // Check if doctor and needs profile completion
            if (staff.role === 'DOCTOR' && !staff.isDoctorProfileComplete) {
                this.navigate('/onboarding/doctor-profile');
            } else {
                this.navigate('/admin');
            }
        } else if (user.isPatient) {
            this.navigate('/patient');
        }
    }
}
