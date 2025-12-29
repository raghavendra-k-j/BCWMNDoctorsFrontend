import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getAccountSetupStatus } from "@/domain/auth/services/account-setup-service";
import { me } from "@/domain/auth/services/auth-service";
import type { AccountSetupStatus } from "@/domain/common/models/account-setup-status";
import { isDoctorProfileSetupRequired, isEmailVerificationRequired } from "@/domain/common/models/account-setup-status";
import { isPasswordChangeRequired } from "@/domain/common/models/password-change-requirement";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { AccountSetupStep } from "./models";

export interface AccountSetupStoreProps {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
}

export class AccountSetupStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();
    redirectPath: string = "/";

    _accountSetupStatus: AccountSetupStatus | null = null;
    _currentStep: AccountSetupStep | null = null;

    constructor({ navigate, sessionStore, t }: AccountSetupStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            submitState: observable.ref,
            redirectPath: observable,
            _accountSetupStatus: observable.ref,
            _currentStep: observable.ref,
            setRedirectPath: action,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Common Getters
    get accountSetupStatus() {
        return this._accountSetupStatus!;
    }
    //#endregion

    //#region Actions
    setRedirectPath(path: string) {
        this.redirectPath = path;
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            // Fetch account setup status and refresh session user in parallel
            const [setupRes, meRes] = await Promise.all([
                getAccountSetupStatus(),
                me({ userType: this.sessionStore.currentUser.userType })
            ]);

            const setupStatus = setupRes.getOrThrow();
            const currentUser = meRes.getOrThrow();

            runInAction(() => {
                this._accountSetupStatus = setupStatus;
                this.sessionStore.updateSession({ currentUser });
                this.initDataState = DataState.data(undefined);
            });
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


    //#region Compute Current Step
    computeCurrentStep(): AccountSetupStep {
        if (this.accountSetupStatus.consentAcceptance.needsAcceptance()) {
            return AccountSetupStep.CONSENT_ACCEPTANCE;
        }
        if (isPasswordChangeRequired(this.accountSetupStatus.passwordChangeRequirement)) {
            return AccountSetupStep.PASSWORD_CHANGE;
        }
        if (isEmailVerificationRequired(this.accountSetupStatus)) {
            return AccountSetupStep.EMAIL_VERIFICATION;
        }
        if (isDoctorProfileSetupRequired(this.accountSetupStatus, this.sessionStore.currentUser)) {
            return AccountSetupStep.DOCTOR_PROFILE_SETUP;
        }
        // All steps completed
        return AccountSetupStep.SETUP_COMPLETED;
    }
    //#endregion

    //#region Navigation
    navigateToRedirectPath() {
        this.navigate(this.redirectPath, { replace: true });
    }
    //#endregion
}
