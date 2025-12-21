import { action, makeObservable, observable } from "mobx";
import type { TFunction } from "i18next";
import { useNavigate } from "react-router";
import { SessionStore } from "@/features/session/store";
import { DoctorProfileStore } from "@/features/auth/doctor-profile/store";
import { StaffProfileStore } from "@/features/auth/staff-profile/store";
import { VerificationStore } from "@/features/auth/verification/store";

export type OnboardingStep = 'verification' | 'profile';

export class OnboardingStore {
    sessionStore: SessionStore;
    navigate: ReturnType<typeof useNavigate>;
    t: TFunction;

    // Sub-Stores
    verificationStore: VerificationStore;
    doctorProfileStore: DoctorProfileStore;
    staffProfileStore: StaffProfileStore;

    // State
    currentStep: OnboardingStep = 'verification';

    constructor({ sessionStore, navigate, t }: { sessionStore: SessionStore; navigate: ReturnType<typeof useNavigate>; t: TFunction }) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        this.verificationStore = new VerificationStore({ sessionStore, t });
        this.doctorProfileStore = new DoctorProfileStore({ sessionStore, navigate, t });
        this.staffProfileStore = new StaffProfileStore({ sessionStore, t });

        makeObservable(this, {
            currentStep: observable,
            setStep: action,
            mount: action
        });
    }

    setStep(step: OnboardingStep) {
        this.currentStep = step;
    }

    async mount() {
        this.verificationStore.init();
        
        // Determine initial step
        // If not verified, stay on verification
        // If verified, go to profile
        if (this.isVerified) {
            this.setStep('profile');
            // Init profile data if needed
            if (this.sessionStore.currentUser?.isStaff) {
                // Check if doctor or generic staff
                 // For now, trigger init of both (or strictly based on role)
                 await this.doctorProfileStore.loadInitData();
                 this.staffProfileStore.init();
            }
        }
    }

    get isVerified() {
        // Simplified check
        return this.verificationStore.emailVerified && this.verificationStore.phoneVerified;
    }

    onVerificationContinue() {
        // If verified, move to next step
        if (this.isVerified) {
            this.setStep('profile');
            this.doctorProfileStore.loadInitData();
            this.staffProfileStore.init();
        }
    }
}
