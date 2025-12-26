import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { UserOnboardingStatus } from "@/domain/auth/models/user-onboarding-status";
import { getUserOnboardingStatus } from "@/domain/auth/services/auth-service";
import { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { type NavigateFunction } from "react-router";

//#region Context,  Hooks and Types
export const OnboardingContext = createContext<OnboardingStore | null>(null);
export const useOnboardingStore = () => {
    const store = useContext(OnboardingContext);
    if (!store) {
        throw new Error("useOnboardingStore must be used within OnboardingContext.Provider");
    }
    return store;
};


export type OnboardingStoreProps = {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
}

export type OnboardingStep = "unknown" | "email-verification" | "phone-verification" | "staff-profile-setup" | "completed";

// Staff-specific onboarding status with doctor profile fields
type StaffOnboardingStatus = UserOnboardingStatus & {
    doctorProfileSetupEnabled: boolean | null;
    doctorProfileSetupRequired: boolean | null;
    doctorProfileSetupComplete: boolean | null;
};

// Type guard to check if status is for staff user with doctor profile fields
function isStaffStatus(status: UserOnboardingStatus): status is StaffOnboardingStatus {
    return status.userType.isStaff && 'doctorProfileSetupEnabled' in status;
}

//#endregion

//#region Store
export class OnboardingStore {

    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    _onboardingStatus: UserOnboardingStatus | null = null;
    initDataState: DataState<void> = DataState.init();
    redirectPath: string = "";
    currentStep: OnboardingStep = "unknown";

    constructor({ sessionStore, navigate, t }: OnboardingStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        makeObservable(this, {
            _onboardingStatus: observable.ref,
            initDataState: observable.ref,
            redirectPath: observable,
            currentStep: observable,
            setRedirectPath: action,
            computeOnboardingStepFromStatus: action,
            skipCurrentStep: action,
            // Computed
            visibleSteps: computed,
            totalSteps: computed,
            currentStepIndex: computed,
            showStepper: computed,
            canSkipCurrentStep: computed,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {

    }
    //#endregion


    //#region Common Getters
    get onboardingStatus() {
        return this._onboardingStatus!;
    }

    get actor() {
        return this.sessionStore.currentUser;
    }
    //#endregion

    //#region Computed - Steps Visibility
    /** Returns the list of visible steps based on onboarding status */
    get visibleSteps(): OnboardingStep[] {
        if (!this._onboardingStatus) return [];
        
        const steps: OnboardingStep[] = [];
        
        if (this.isEmailVerificationVisible()) {
            steps.push("email-verification");
        }
        if (this.isPhoneVerificationVisible()) {
            steps.push("phone-verification");
        }
        if (this.isStaffProfileSetupVisible()) {
            steps.push("staff-profile-setup");
        }
        
        return steps;
    }

    /** Total number of visible onboarding steps */
    get totalSteps(): number {
        return this.visibleSteps.length;
    }

    /** Current step index (0-based) in the visible steps array */
    get currentStepIndex(): number {
        return this.visibleSteps.indexOf(this.currentStep);
    }

    /** Show stepper only if there are more than one visible step */
    get showStepper(): boolean {
        return this.totalSteps > 1;
    }

    /** Check if current step can be skipped (enabled but not required) */
    get canSkipCurrentStep(): boolean {
        if (!this._onboardingStatus) return false;
        
        const contactStatus = this.onboardingStatus.contactVerificationStatus;
        
        switch (this.currentStep) {
            case "email-verification":
                return contactStatus.emailVerificationEnabled && !contactStatus.emailVerificationRequired;
            case "phone-verification":
                return contactStatus.phoneVerificationEnabled && !contactStatus.phoneVerificationRequired;
            case "staff-profile-setup": {
                const status = this.onboardingStatus;
                if (!isStaffStatus(status)) return false;
                return status.doctorProfileSetupEnabled === true && status.doctorProfileSetupRequired !== true;
            }
            default:
                return false;
        }
    }
    //#endregion

    //#region Common Actions
    setRedirectPath(path: string) {
        this.redirectPath = path;
    }

    /** Skip the current step and move to the next one */
    skipCurrentStep() {
        if (!this.canSkipCurrentStep) {
            logger.warn("Cannot skip current step - it is required");
            return;
        }
        
        logger.debug(`Skipping step: ${this.currentStep}`);
        this.moveToNextStep();
    }

    /** Move to the next step in the onboarding flow */
    private moveToNextStep() {
        const currentIndex = this.currentStepIndex;
        
        if (currentIndex >= 0 && currentIndex < this.visibleSteps.length - 1) {
            // Move to next visible step
            this.currentStep = this.visibleSteps[currentIndex + 1];
        } else {
            // No more steps, mark as completed
            this.currentStep = "completed";
        }
        
        logger.debug("Moved to step:", this.currentStep);
    }
    //#endregion

    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const response = (await getUserOnboardingStatus()).getOrThrow();
            runInAction(() => {
                this._onboardingStatus = response;
                this.computeOnboardingStepFromStatus();
                this.initDataState = DataState.data(undefined);
            })
        }
        catch (error) {
            logger.error(`loadInitData error:`, error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Compute Onboarding Step From Status
    public computeOnboardingStepFromStatus() {
        if (this.shouldShowEmailVerification()) {
            this.currentStep = "email-verification";
        }
        else if (this.shouldShowPhoneVerification()) {
            this.currentStep = "phone-verification";
        }
        else if (this.shouldShowStaffProfileSetup()) {
            this.currentStep = "staff-profile-setup";
        }
        else {
            this.currentStep = "completed";
        }
        logger.debug("currentStep: ", this.currentStep);
    }
    //#endregion

    //#region Step Visibility Checks (whether step should appear in the flow)
    /** Email verification is visible if enabled and not yet verified */
    private isEmailVerificationVisible(): boolean {
        const contactStatus = this.onboardingStatus.contactVerificationStatus;
        return contactStatus.emailVerificationEnabled && !contactStatus.emailVerified;
    }

    /** Phone verification is visible if enabled and not yet verified */
    private isPhoneVerificationVisible(): boolean {
        const contactStatus = this.onboardingStatus.contactVerificationStatus;
        return contactStatus.phoneVerificationEnabled && !contactStatus.phoneVerified;
    }

    /** Staff profile setup is visible if enabled and not yet complete */
    private isStaffProfileSetupVisible(): boolean {
        const status = this.onboardingStatus;
        // Only show for staff users with doctor profile enabled and not complete
        if (!isStaffStatus(status)) return false;
        return status.doctorProfileSetupEnabled === true && status.doctorProfileSetupComplete !== true;
    }
    //#endregion

    //#region Should Show Step (determines if step should be the current active step)
    public shouldShowEmailVerification(): boolean {
        return this.isEmailVerificationVisible();
    }

    public shouldShowPhoneVerification(): boolean {
        return this.isPhoneVerificationVisible();
    }

    public shouldShowStaffProfileSetup(): boolean {
        return this.isStaffProfileSetupVisible();
    }
    //#endregion

}
//#endregion
