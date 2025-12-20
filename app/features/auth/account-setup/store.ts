import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { completeAccountSetup, getAccountSetupData, saveAuthDetails } from "@/domain/auth/services/auth-service";
import type { AccountSetupData, AccountSetupReq } from "@/domain/auth/models/account-setup-models";
import { UserType } from "@/domain/common/models/user-type";
import { buildPasswordValidator } from "@/domain/validation/common-validations";
import { getAdminHomePath, getPatientHomePath } from "@/features/shared/utils/auth-nav-util";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "@/features/session/store";
import type { TFunction } from "i18next";
import { composeRules } from "@/core/validation/validator";
import { baseNamespace } from "@/i18n/namespaces";
import type { AppError } from "@/core/error/app-error";

export interface AccountSetupStoreProps {
    token: string;
    facilityId: number;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
}

export class AccountSetupStore {
    token: string;
    facilityId: number;
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;

    initState: DataState<AccountSetupData> = DataState.init();
    submitState: DataState<void> = DataState.init();

    // Error dialog state
    errorDialogOpen = false;
    currentError: AppError | null = null;
    private lastErrorAction: 'load' | 'submit' | null = null;

    form = new FieldsController();

    passwordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;
    tacAccepted = false;

    constructor({ token, facilityId, navigate, sessionStore, t }: AccountSetupStoreProps) {
        this.token = token;
        this.facilityId = facilityId;
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;

        makeObservable(this, {
            initState: observable.ref,
            submitState: observable.ref,
            tacAccepted: observable,
            errorDialogOpen: observable,
            currentError: observable.ref,
            tokenData: computed,
            isTokenExpired: computed,
            isSetupCompleted: computed,
            isUserMismatch: computed,
            mount: action,
            unmount: action,
            setTacAccepted: action,
            showError: action,
            dismissError: action,
        });

        this.initFields();
        this.form.captureInitialState();
    }

    get isUserMismatch(): boolean {
        if (!this.sessionStore.isLoggedIn || !this.tokenData) return false;

        const currentUserId = String(this.sessionStore.currentUser.id);
        const data = this.tokenData;

        if (data.userType.isStaff) {
            return !!data.staffId && currentUserId !== String(data.staffId);
        }

        if (data.userType.isPatient) {
            return !!data.patientId && currentUserId !== String(data.patientId);
        }

        return false;
    }

    private initFields() {
        this.passwordField = this.form.field<string>("password", "", {
            validator: buildPasswordValidator({ label: "Password" }),
        });

        const confirmValidator = composeRules<string>([
            (value) => {
                if (!value || value.trim() === "") {
                    return "Confirm password is required";
                }
                return null;
            },
            (value) => {
                if (value !== this.passwordField.value) {
                    return "Passwords do not match";
                }
                return null;
            },
        ]);

        this.confirmPasswordField = this.form.field<string>("confirmPassword", "", {
            validator: confirmValidator,
        });
    }

    get tokenData(): AccountSetupData | null {
        return this.initState.value ?? null;
    }

    get isTokenExpired(): boolean {
        return this.tokenData?.isTokenExpired ?? false;
    }

    get isSetupCompleted(): boolean {
        return this.tokenData?.setupCompleted ?? false;
    }

    mount() {
        this.loadTokenDetails();
    }

    unmount() {
        // Cleanup if needed
    }

    setTacAccepted(value: boolean) {
        this.tacAccepted = value;
    }

    showError(error: AppError, action: 'load' | 'submit') {
        this.currentError = error;
        this.errorDialogOpen = true;
        this.lastErrorAction = action;
    }

    dismissError() {
        this.errorDialogOpen = false;
        this.currentError = null;
        this.lastErrorAction = null;
    }

    retryLastAction() {
        if (this.lastErrorAction === 'load') {
            this.loadTokenDetails();
        } else if (this.lastErrorAction === 'submit') {
            this.completeSetup();
        }
    }

    async loadTokenDetails() {
        try {
            runInAction(() => {
                this.initState = DataState.loading();
            });

            const result = await getAccountSetupData({ 
                token: this.token, 
                facilityId: this.facilityId 
            });
            const data = result.getOrThrow();

            runInAction(() => {
                this.initState = DataState.data(data);
            });
        } catch (error) {
            logger.error("Failed to load token details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initState = DataState.error(appError);
                this.showError(appError, 'load');
            });
        }
    }

    validateForm(): boolean {
        if (!this.tacAccepted) {
            toast.error(this.t("validations.tacRequired", { ns: "auth" }));
            return false;
        }
        return this.form.validateForm();
    }

    async completeSetup() {
        if (!this.validateForm()) {
            toast.error(this.t("validation.failed", { ns: baseNamespace }));
            return;
        }

        try {
            runInAction(() => {
                this.submitState = DataState.loading();
            });

            const req: AccountSetupReq = {
                accountSetupToken: {
                    facilityId: this.facilityId,
                    token: this.token,
                    emailToken: null,
                },
                password: this.passwordField.value,
            };

            const result = await completeAccountSetup({ req });
            const loginRes = result.getOrThrow();

            this.sessionStore.updateSession({
                currentUser: loginRes.currentUser,
                authToken: loginRes.authToken,
            });

            await saveAuthDetails({
                authToken: loginRes.authToken,
                userType: loginRes.currentUser.isStaff ? UserType.STAFF : UserType.PATIENT,
                rememberMe: true,
            });

            runInAction(() => {
                this.submitState = DataState.data(undefined);
            });

            toast.success(this.t("accountSetup.success", { ns: "auth" }));

            if (loginRes.currentUser.isStaff) {
                this.navigate(getAdminHomePath(), { replace: true });
            } else {
                this.navigate(getPatientHomePath(), { replace: true });
            }
        } catch (error) {
            logger.error("Failed to complete account setup:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
                this.showError(appError, 'submit');
            });
        }
    }
}
