import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getAccountSetupPolicy, refreshAccountSetupStatus } from "@/domain/auth/services/account-setup-service";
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

export interface AccountSetupStoreProps {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
}

interface StepPolicy {
    enabled: boolean;
    required: boolean;
}

interface StepStatus {
    isVerified?: boolean;
    isSkipped?: boolean;
    isCompleted?: boolean;
}

export class AccountSetupStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();
    redirectPath: string = "/";

    private _accountSetupPolicy: AccountSetupPolicy | null = null;
    private _accountSetupStatus: AccountSetupStatus | null = null;

    constructor({ navigate, sessionStore, t }: AccountSetupStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable<AccountSetupStore, '_accountSetupPolicy' | '_accountSetupStatus'>(this, {
            initDataState: observable.ref,
            submitState: observable.ref,
            redirectPath: observable,
            _accountSetupPolicy: observable.ref,
            _accountSetupStatus: observable.ref,
            setRedirectPath: action,
            totalSteps: computed,
            completedSteps: computed,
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
        // Cleanup if needed
    }
    // #endregion

    // #region Getters
    get accountSetupStatus() {
        return this._accountSetupStatus!;
    }

    get accountSetupPolicy() {
        return this._accountSetupPolicy!;
    }

    get actor() {
        return this.sessionStore.currentUser;
    }
    // #endregion

    // #region Step Applicability
    private get isConsentApplicable(): boolean {
        return this.accountSetupStatus.consentAcceptance.currentDocumentVersion !== null;
    }

    private get isConsentCompleted(): boolean {
        return this.isConsentApplicable &&
            !this.accountSetupStatus.consentAcceptance.needsAcceptance();
    }

    private get isPasswordChangeCompleted(): boolean {
        return !isPasswordChangeRequired(this.accountSetupStatus.passwordChangeRequirement);
    }

    private get isPhoneVerificationApplicable(): boolean {
        return this.accountSetupPolicy.phoneVerification.enabled;
    }

    private get isEmailVerificationApplicable(): boolean {
        return this.accountSetupPolicy.emailVerification.enabled;
    }

    private get isDoctorProfileApplicable(): boolean {
        return (
            this.accountSetupPolicy.doctorProfileSetup !== null &&
            this.actor.userType.isStaff &&
            this.sessionStore.adminUser.sessionRole.type.isDoctor
        );
    }

    private get isDoctorProfileCompleted(): boolean {
        return this.isDoctorProfileApplicable &&
            (this.accountSetupStatus.doctorProfileSetup?.isCompleted ?? false);
    }
    // #endregion

    // #region Step Counts
    get totalSteps(): number {
        const applicableSteps = [
            true, // Password step is always present
            this.isConsentApplicable,
            this.isPhoneVerificationApplicable,
            this.isEmailVerificationApplicable,
            this.isDoctorProfileApplicable,
        ];

        return applicableSteps.filter(Boolean).length;
    }

    get completedSteps(): number {
        const completedStepsList = [
            this.isConsentCompleted,
            this.isPasswordChangeCompleted,
            this.isPhoneVerificationApplicable &&
            this.accountSetupStatus.phoneVerification.isVerified,
            this.isEmailVerificationApplicable &&
            this.accountSetupStatus.emailVerification.isVerified,
            this.isDoctorProfileCompleted,
        ];

        return completedStepsList.filter(Boolean).length;
    }
    // #endregion

    // #region Actions
    setRedirectPath(path: string) {
        this.redirectPath = path;
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            const [policyRes, statusRes, meRes] = await Promise.all([
                getAccountSetupPolicy(),
                refreshAccountSetupStatus(),
                me({ userType: this.sessionStore.currentUser.userType })
            ]);

            const policy = policyRes.getOrThrow();
            const setupStatus = statusRes.getOrThrow();
            const currentUser = meRes.getOrThrow();

            runInAction(() => {
                this._accountSetupPolicy = policy;
                this._accountSetupStatus = setupStatus;
                this.sessionStore.updateSession({ currentUser: currentUser });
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

    updateAccountSetupStatus(status: AccountSetupStatus) {
        runInAction(() => {
            this._accountSetupStatus = status;
        });
    }
    // #endregion

    // #region Step Visibility
    private shouldShowStep(
        policy: StepPolicy,
        status: StepStatus
    ): boolean {
        const isCompleted = status.isCompleted ?? status.isVerified ?? false;
        const isSkipped = status.isSkipped ?? false;

        if (isCompleted || !policy.enabled) return false;
        if (isSkipped && !policy.required) return false;

        return true;
    }

    private shouldShowPhoneVerification(): boolean {
        return false;
        return this.shouldShowStep(
            this.accountSetupPolicy.phoneVerification,
            this.accountSetupStatus.phoneVerification
        );
    }

    private shouldShowEmailVerification(): boolean {
         return false;
        return this.shouldShowStep(
            this.accountSetupPolicy.emailVerification,
            this.accountSetupStatus.emailVerification
        );
    }

    private shouldShowDoctorProfileSetup(): boolean {
        if (!this.isDoctorProfileApplicable) return false;

        const doctorPolicy = this.accountSetupPolicy.doctorProfileSetup!;
        const doctorStatus = this.accountSetupStatus.doctorProfileSetup;

        if (!doctorStatus) {
            throw new Error("Doctor profile setup status is null");
        }

        return this.shouldShowStep(doctorPolicy, doctorStatus);
    }
    // #endregion

    // #region Current Step
    get currentStep(): AccountSetupStep {
        const steps = [
            {
                condition: !this.isConsentCompleted && this.isConsentApplicable,
                step: AccountSetupStep.CONSENT_ACCEPTANCE
            },
            {
                condition: !this.isPasswordChangeCompleted,
                step: AccountSetupStep.PASSWORD_CHANGE
            },
            {
                condition: this.shouldShowPhoneVerification(),
                step: AccountSetupStep.PHONE_VERIFICATION
            },
            {
                condition: this.shouldShowEmailVerification(),
                step: AccountSetupStep.EMAIL_VERIFICATION
            },
            {
                condition: this.shouldShowDoctorProfileSetup(),
                step: AccountSetupStep.DOCTOR_PROFILE_SETUP
            },
        ];

        const currentStep = steps.find(s => s.condition);
        return currentStep?.step ?? AccountSetupStep.SETUP_COMPLETED;
    }
    // #endregion

    // #region Navigation
    navigateToRedirectPath() {
        this.navigate(this.redirectPath, { replace: true });
    }
    // #endregion
}