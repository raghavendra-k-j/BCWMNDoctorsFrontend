import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { StaffUserOnboardingStatus, UserOnboardingStatus } from "@/domain/auth/models/user-onboarding-status";
import { getUserOnboardingStatus } from "@/domain/auth/services/auth-service";
import { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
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
//#endregion

//#region Store
export class OnboardingStore {

    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();
    _onboardingStatus: UserOnboardingStatus | null = null;
    redirectPath: string = "";
    currentStep: OnboardingStep = "unknown";

    constructor({ sessionStore, navigate, t }: OnboardingStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;

        makeObservable(this, {
            initDataState: observable.ref,
            _onboardingStatus: observable.ref,
            redirectPath: observable,
            currentStep: observable,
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
    get onboardingStatus(): UserOnboardingStatus {
        return this._onboardingStatus!;
    }
    //#endregion


    //#region Common Setters
    setRedirectPath(path: string) {
        this.redirectPath = path;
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

    //#region Should Show Step (determines if step should be the current active step)
    public shouldShowEmailVerification(): boolean {
        const status = this.onboardingStatus.contactVerificationStatus;
        return !status.emailVerified && status.emailVerificationEnabled;
    }

    public shouldShowPhoneVerification(): boolean {
        const status = this.onboardingStatus.contactVerificationStatus;
        return !status.phoneVerified && status.phoneVerificationEnabled;
    }

    public shouldShowStaffProfileSetup(): boolean {
        if (this.sessionStore.currentUser.userType.isStaff && this.sessionStore.adminUser.sessionRole.type.isDoctor) {
            const status = this.onboardingStatus as StaffUserOnboardingStatus;
            return status.doctorProfileSetupEnabled === true && status.doctorProfileSetupComplete === false;
        }
        return false;
    }
    //#endregion

}
//#endregion
