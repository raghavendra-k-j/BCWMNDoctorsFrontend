import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getAccountSetupPolicy, getAccountSetupStatus, refreshAccountSetupStatus, resetAccountSetup } from "@/domain/auth/services/account-setup-service";
import { me } from "@/domain/auth/services/auth-service";
import type { AccountSetupPolicy } from "@/domain/common/models/account-setup-policy";
import type { AccountSetupStatus } from "@/domain/common/models/account-setup-status";
import { isPasswordChangeRequired } from "@/domain/common/models/password-change-requirement";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import { AccountSetupStep } from "./models";
import { shouldRequestDoctorProfileSetup, shouldRequestEmailVerification, shouldRequestPhoneVerification } from "./utils";

export interface AccountSetupStoreProps {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
    shouldResetAccountSetup?: boolean;
    onResetComplete?: () => void;
}

export class AccountSetupStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
    shouldResetAccountSetup: boolean;
    onResetComplete?: () => void;

    initDataState: DataState<void> = DataState.init();
    redirectPath: string = "/";

    private _accountSetupPolicy: AccountSetupPolicy | null = null;
    private _accountSetupStatus: AccountSetupStatus | null = null;
    private _currentStep: AccountSetupStep | null = null;
    private _phoneVerificationDone: boolean = false;

    constructor({ navigate, sessionStore, t, shouldResetAccountSetup = false, onResetComplete }: AccountSetupStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;
        this.shouldResetAccountSetup = shouldResetAccountSetup;
        this.onResetComplete = onResetComplete;
        makeObservable<AccountSetupStore, "_accountSetupPolicy" | "_accountSetupStatus" | "_currentStep" | "_phoneVerificationDone">(this, {
            initDataState: observable.ref,
            redirectPath: observable,
            _accountSetupPolicy: observable.ref,
            _currentStep: observable.ref,
            _accountSetupStatus: observable.ref,
            _phoneVerificationDone: observable,
            setRedirectPath: action,
            currentStep: computed,
        });
    }

    // #region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {

    }
    // #endregion

    // #region Getters
    get accountSetupStatus() {
        return this._accountSetupStatus!;
    }

    get accountSetupPolicy() {
        return this._accountSetupPolicy!;
    }

    get currentStep() {
        return this._currentStep!;
    }
    //#endregion

    //#region Common Actions
    setRedirectPath(path: string) {
        this.redirectPath = path;
    }

    markPhoneVerificationDone() {
        this._phoneVerificationDone = true;
    }
    //#endregion

    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            // If reset is requested, call the reset API first
            if (this.shouldResetAccountSetup) {
                const resetRes = await resetAccountSetup();
                if (resetRes.isError()) {
                    throw resetRes.error;
                }
                this.onResetComplete?.();
                // Reset the flag internally so we don't reset again if called
                this.shouldResetAccountSetup = false;
                
                // IMPORTANT: Do NOT return here. Continue to load fresh data.
            }

            // Fetch account setup status and refresh session user in parallel
            const [refreshStateRes, policyRes, statusRes, meRes] = await Promise.all([
                refreshAccountSetupStatus(),
                getAccountSetupPolicy(),
                getAccountSetupStatus(),
                me({ userType: this.sessionStore.currentUser.userType })
            ]);

            const refreshState = refreshStateRes.getOrThrow();
            const policy = policyRes.getOrThrow();
            const status = statusRes.getOrThrow();
            const currentUser = meRes.getOrThrow();

            runInAction(() => {
                this._accountSetupPolicy = policy;
                this._accountSetupStatus = status;
                this.sessionStore.updateSession({ currentUser });
                this.initDataState = DataState.data(undefined);
            });
        } catch (error) {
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
        if (isPasswordChangeRequired(this.accountSetupStatus.passwordChangeRequirement)) {
            return AccountSetupStep.PASSWORD_CHANGE;
        }
        if (!this._phoneVerificationDone && shouldRequestPhoneVerification(this.accountSetupStatus.phoneVerification, this.accountSetupPolicy.phoneVerification)) {
            return AccountSetupStep.PHONE_VERIFICATION;
        }
        if (shouldRequestEmailVerification(this.accountSetupStatus.emailVerification, this.accountSetupPolicy.emailVerification)) {
            return AccountSetupStep.EMAIL_VERIFICATION;
        }
        if (shouldRequestDoctorProfileSetup(this.sessionStore.currentUser, this.accountSetupStatus.doctorProfileSetup, this.accountSetupPolicy.doctorProfileSetup)) {
            return AccountSetupStep.DOCTOR_PROFILE_SETUP;
        }
        return AccountSetupStep.SETUP_COMPLETED;
    }
    // #endregion

    // #region Navigation
    navigateToRedirectPath() {
        this.navigate(this.redirectPath, { replace: true });
    }
    // #endregion
}