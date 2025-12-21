import { action, makeObservable, observable, runInAction } from "mobx";
import type { TFunction } from "i18next";
import { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
// import { sendEmailVerification, verifyEmail, sendPhoneVerification, verifyPhone } from "@/domain/auth/services/verification-service"; 
import { toast, type ToastId } from "@/ui/components/toast";
import { authNamespace } from "@/i18n/namespaces";

export type VerificationMode = 'email' | 'phone';
export type PhoneVerificationMethod = 'sms' | 'whatsapp';

export class VerificationStore {
    sessionStore: SessionStore;
    t: TFunction;

    // Flags (These would typically come from backend config or user status)
    isEmailVerificationEnabled = true;
    isEmailVerificationRequired = true;
    isPhoneVerificationEnabled = true; // For now default to true
    isPhoneVerificationRequired = true;

    // Logic States
    emailVerified = false;
    phoneVerified = false;

    // UI States
    emailState: DataState<void> = DataState.init();
    phoneState: DataState<void> = DataState.init();
    otpState: DataState<void> = DataState.init();
    
    // OTP Handling
    showOtpInput = false;
    activeMode: VerificationMode | null = null;
    otpValue = "";

    constructor({ sessionStore, t }: { sessionStore: SessionStore; t: TFunction }) {
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable(this, {
            emailVerified: observable,
            phoneVerified: observable,
            emailState: observable.ref,
            phoneState: observable.ref,
            otpState: observable.ref,
            showOtpInput: observable,
            activeMode: observable,
            otpValue: observable,
            
            init: action,
            sendEmailVerification: action,
            sendPhoneVerification: action,
            verifyOtp: action,
            setOtpValue: action,
            closeOtp: action,
        });
    }

    init() {
        // Hydrate status from session user
        const user = this.sessionStore.currentUser;
        if (user) {
            // Need to cast to specific user types to access verification fields
             if (user.isStaff) {
                const staff = user as any; // Using any to bypass strict type checks for now as CurrentStaffUser has these fields
                this.emailVerified = staff.isEmailVerified;
                this.phoneVerified = staff.isPhoneVerified;
            } else if (user.isPatient) {
                const patient = user as any;
                this.emailVerified = patient.isEmailVerified;
                this.phoneVerified = patient.isPhoneVerified;
            }
        }
    }

    async sendEmailVerification() {
        if (this.emailVerified) return;
        
        let toastId;
        try {
            runInAction(() => this.emailState = DataState.loading());
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));
            
            // await api.sendEmailVerification(this.sessionStore.currentUser.id);
            // Simulating API call
            await new Promise(r => setTimeout(r, 1000));

            runInAction(() => this.emailState = DataState.data(undefined));
            toast.success(this.t("verification.email.sent", { ns: authNamespace, email: this.sessionStore.currentUser.identifier }), { id: toastId });
        } catch (err) {
            runInAction(() => this.emailState = DataState.error(err as any));
            toast.error("Failed to send verification email", { id: toastId });
        }
    }

    async sendPhoneVerification(method: PhoneVerificationMethod) {
        if (this.phoneVerified) return;

        let toastId;
        try {
            runInAction(() => {
                this.phoneState = DataState.loading();
                this.activeMode = 'phone';
            });
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));

             // await api.sendPhoneVerification(this.sessionStore.currentUser.id, method);
            // Simulating API call
            await new Promise(r => setTimeout(r, 1000));

            runInAction(() => {
                this.phoneState = DataState.data(undefined);
                this.showOtpInput = true;
            });
             toast.success(this.t("verification.phone.sent", { ns: authNamespace, phone: "your number" }), { id: toastId });
        } catch (err) {
            runInAction(() => this.phoneState = DataState.error(err as any));
            toast.error("Failed to send OTP", { id: toastId });
        }
    }

    setOtpValue(val: string) {
        this.otpValue = val;
    }

    closeOtp() {
        this.showOtpInput = false;
        this.otpValue = "";
        this.activeMode = null;
    }

    async verifyOtp() {
        if (!this.otpValue) return;

        let toastId;
        try {
            runInAction(() => this.otpState = DataState.loading());
            toastId = toast.loading(this.t("verification.status.pending", { ns: authNamespace }));

            // await api.verifyOtp(this.sessionStore.currentUser.id, this.otpValue);
            // Simulating API call
            await new Promise(r => setTimeout(r, 1000));

            runInAction(() => {
                this.otpState = DataState.data(undefined);
                if (this.activeMode === 'phone') {
                    this.phoneVerified = true;
                }
                this.closeOtp();
            });
            toast.success(this.t("verification.status.verified", { ns: authNamespace }), { id: toastId });
        } catch (err) {
            runInAction(() => this.otpState = DataState.error(err as any));
            toast.error("Invalid OTP", { id: toastId });
        }
    }
}
