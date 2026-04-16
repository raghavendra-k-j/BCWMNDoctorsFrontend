import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import type { InitiateAccountSetupReq, InitiateAccountSetupVerificationReq } from "@/domain/auth/models/account-setup-models";
import type { AuthPreflightReq } from "@/domain/auth/models/login-models";
import { authPreflight, initiateAccountSetup, initiateAccountSetupVerification, login, saveAuthDetails } from "@/domain/auth/services/auth-service";
import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { OtpDeliveryChannel } from "@/domain/common/models/otp-delivery-channel";
import { VerificationMode } from "@/domain/common/models/verification-mode";
import { getIdentifierType, type IdentifierType } from "@/core/utils/identifier-util";
import { TWO_FA_ENABLED } from "@/domain/auth/config/two-fa-config";
import { initiate2fa } from "@/domain/auth/services/two-fa-service";
import { UserType } from "@/domain/common/models/user-type";
import { buildIdentifierValidator, buildLoginPasswordValidator } from "@/domain/validation/auth-validators";
import { buildAccountSetupV2Route, forgotPasswordRoute, twoFaRoute } from "@/features/shared/routes/auth-routes";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import type { SessionStore } from "../../session/store";

//#region Login Form State Enum
export enum LoginFormState {
    INITIAL = "initial",
    CHECKING_PREFLIGHT = "checking_preflight",
    PENDING_ACCOUNT_SETUP = "pending_account_setup",
    ENTER_PASSWORD = "enter_password",
}
//#endregion

//#region Context, Hooks
export const LoginContext = createContext<LoginStore | null>(null);
export const useLoginStore = () => {
    const store = useContext(LoginContext);
    if (!store) {
        throw new Error("useLoginStore must be used within a LoginContext.Provider");
    }
    return store;
};
//#endregion


//#region Store Props
export interface LoginStoreProps {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
    userType: UserType;
    prefillIdentifier?: string;
}
//#endregion


//#region Store
export class LoginStore {
    sessionStore: SessionStore;
    navigate: NavigateFunction;
    t: TFunction;
    readonly userType: UserType;
    private readonly prefillIdentifier?: string;

    form = new FieldsController();

    // Debounced account check
    private debouncedCheckAccount: DebouncedFn | null = null;

    // Form Fields
    identifierField!: FieldState<string>;
    passwordField!: FieldState<string>;

    // UI State
    rememberMe: boolean = true;
    redirectPath: string;
    isLoggingIn: boolean = false;
    isInitiatingSetup: boolean = false;
    loginFormState: LoginFormState = LoginFormState.INITIAL;
    /** True while the silent (debounced) account check backend request is in progress */
    isSilentCheckInProgress: boolean = false;
    selectedOtpChannel: OtpDeliveryChannel = OtpDeliveryChannel.SMS;


    constructor({ sessionStore, navigate, t, userType, prefillIdentifier }: LoginStoreProps) {
        this.sessionStore = sessionStore;
        this.navigate = navigate;
        this.t = t;
        this.userType = userType;
        this.prefillIdentifier = prefillIdentifier;
        this.redirectPath = this.defaultRedirectPath;
        makeObservable(this, {
            rememberMe: observable,
            redirectPath: observable,
            isLoggingIn: observable,
            isInitiatingSetup: observable,
            loginFormState: observable,
            isSilentCheckInProgress: observable,
            selectedOtpChannel: observable,
            isCheckingAccount: computed,
            isIdentifierEditable: computed,
            identifierType: computed,
            shouldShowPasswordField: computed,
            isAccountSetupPending: computed,
        });
        this.initFields();
        this.form.captureInitialState();
    }

    //#region Computed Properties based on UserType
    get defaultRedirectPath(): string {
        return getUserHomeRoute(this.userType);
    }

    get showSignUpLink(): boolean {
        return this.userType.isPatient;
    }

    get title(): string {
        const key = this.userType.isPatient ? "patientLogin.title" : "staffLogin.title";
        return this.t(key, { ns: authNamespace });
    }

    get description(): string {
        const key = this.userType.isPatient ? "patientLogin.description" : "staffLogin.description";
        return this.t(key, { ns: authNamespace });
    }
    // #endregion

    //#region Computed - Account Check
    get isCheckingAccount(): boolean {
        return this.loginFormState === LoginFormState.CHECKING_PREFLIGHT;
    }

    get isIdentifierEditable(): boolean {
        return this.loginFormState === LoginFormState.INITIAL;
    }

    get identifierType(): IdentifierType {
        return getIdentifierType(this.identifierField.value);
    }

    get shouldShowPasswordField(): boolean {
        return this.loginFormState === LoginFormState.ENTER_PASSWORD;
    }

    get isAccountSetupPending(): boolean {
        return this.loginFormState === LoginFormState.PENDING_ACCOUNT_SETUP;
    }
    //#endregion

    //#region Lifecycle
    mount() {
        if (this.prefillIdentifier) {
            this.identifierField.set(this.prefillIdentifier);
            this.continueToCheckAccount();
        }
        this.debouncedCheckAccount = debounce({
            callback: () => this.checkAccountSilently(),
            delay: 500
        });
    }

    unmount() {
        this.debouncedCheckAccount?.cancel();
        this.debouncedCheckAccount = null;
    }
    //#endregion


    // #region Init Fields
    private initFields() {
        const validator = buildIdentifierValidator({ t: this.t });
        this.identifierField = this.form.field<string>("identifier", "", {
            validator,
        });
        this.passwordField = this.form.field<string>("password", "", {
            validator: buildLoginPasswordValidator({ t: this.t }),
        });
    }
    // #endregion


    // #region Actions
    setRememberMe(value: boolean) {
        runInAction(() => {
            this.rememberMe = value;
        });
    }

    setRedirectPath(path: string) {
        runInAction(() => {
            this.redirectPath = path;
        });
    }

    goToForgotPassword() {
        this.navigate(`${forgotPasswordRoute}?userType=${this.userType.value}`);
    }

    handleEditIdentifier() {
        runInAction(() => {
            this.loginFormState = LoginFormState.INITIAL;
        });
    }

    setOtpChannel(channel: OtpDeliveryChannel) {
        runInAction(() => {
            this.selectedOtpChannel = channel;
        });
    }

    async goToAccountSetup() {
        if (this.isInitiatingSetup) {
            return;
        }

        const identifier = this.identifierField.value.trim();
        runInAction(() => { this.isInitiatingSetup = true; });
        try {
            const req: InitiateAccountSetupReq = {
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
                identifier: identifier,
            };
            const result = (await initiateAccountSetup(req)).getOrThrow();
            const state = result.accountSetupState!;
            const setupId = state.accountSetupId;

            // If current step is PRIMARY_VERIFICATION, dynamically trigger OTP before navigating.
            if (state.currentStep === AccountSetupStep.PRIMARY_VERIFICATION) {
                const verificationMode = state.verificationStepState?.verificationMode;

                await initiateAccountSetupVerification({
                    accountSetupId: setupId,
                    currentStep: AccountSetupStep.PRIMARY_VERIFICATION,
                    otpDeliveryChannel:
                        verificationMode === VerificationMode.PHONE
                            ? this.selectedOtpChannel
                            : undefined,
                });
            }

            this.navigate(buildAccountSetupV2Route(setupId));
        } catch (error) {
            logger.error("Failed to initiate account setup:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => { this.isInitiatingSetup = false; });
        }
    }
    // #endregion

    // #region Debounced Account Check
    /**
     * Triggers a debounced account check. Called from the view when identifier changes.
     */
    triggerDebouncedCheck() {
        this.debouncedCheckAccount?.();
    }

    /**
     * Silently check if account exists. Used for debounced auto-check during typing.
     * Only updates UI if account is found - no error toasts shown.
     */
    private async checkAccountSilently(): Promise<void> {
        const identifier = this.identifierField.value.trim();

        // Skip if identifier is too short or already checked
        if (identifier.length < 3) return;

        // Skip if already showing password field or setup pending
        if (this.loginFormState === LoginFormState.ENTER_PASSWORD ||
            this.loginFormState === LoginFormState.PENDING_ACCOUNT_SETUP) {
            return;
        }

        runInAction(() => { this.isSilentCheckInProgress = true; });
        try {
            const req: AuthPreflightReq = {
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
                identifier: identifier,
            };
            const result = await authPreflight(req);

            if (result.isError()) {
                // Silent fail - do nothing on error
                return;
            }

            const data = result.getData();
            if (data === null) {
                // Account not found - silent, don't show error
                return;
            }
            if (!data.isActive) {
                // Inactive account - silent
                return;
            }
            if (!data.accountSetupCompleted) {
                // Account exists but setup pending - show setup flow
                runInAction(() => {
                    this.loginFormState = LoginFormState.PENDING_ACCOUNT_SETUP;
                });
                return;
            }
            // Account exists and is active - show password field
            runInAction(() => {
                this.loginFormState = LoginFormState.ENTER_PASSWORD;
            });
        } catch (error) {
            // Silent fail - no error logging or toasts during typing
        } finally {
            runInAction(() => { this.isSilentCheckInProgress = false; });
        }
    }
    // #endregion

    // #region Check Account
    async continueToCheckAccount() {
        if (!this.identifierField.validate()) {
            return;
        }
        runInAction(() => { this.loginFormState = LoginFormState.CHECKING_PREFLIGHT; });
        try {
            const req: AuthPreflightReq = {
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
                identifier: this.identifierField.value,
            };
            const result = await authPreflight(req);

            if (result.isError()) {
                const error = result.getError();
                throw error;
            }

            const data = result.getData();
            if (data === null) {
                errorToast(this.t("messages.accountNotFound", { ns: authNamespace }));
                runInAction(() => { this.loginFormState = LoginFormState.INITIAL; });
                return;
            }
            if (!data.isActive) {
                errorToast(this.t("messages.accountInactive", { ns: authNamespace }));
                runInAction(() => { this.loginFormState = LoginFormState.INITIAL; });
                return;
            }
            if (!data.accountSetupCompleted) {
                runInAction(() => { this.loginFormState = LoginFormState.PENDING_ACCOUNT_SETUP; });
                return;
            }
            runInAction(() => { this.loginFormState = LoginFormState.ENTER_PASSWORD; });
        }
        catch (error) {
            logger.error(`${this.userType.value} check account failed`, error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
            runInAction(() => {
                this.loginFormState = LoginFormState.INITIAL;
            });
        }
    }
    // #endregion

    // #region Login
    async login(): Promise<void> {
        if (!this.form.validateForm()) {
            return;
        }
        try {
            runInAction(() => {
                this.isLoggingIn = true;
            });
            const result = (await login({
                identifier: this.identifierField.value,
                password: this.passwordField.value,
                facilityId: facilityConfig.facilityId,
                userType: this.userType.value,
            })).getOrThrow();

            if (TWO_FA_ENABLED) {
                // Initiate 2FA — defer session setup until OTP is verified
                const twoFaRes = await initiate2fa({
                    recipient: this.identifierField.value.trim(),
                    userType: this.userType.value,
                    channelType: "sms",
                });
                if (twoFaRes.isError()) {
                    errorToast(twoFaRes.error.message, { description: twoFaRes.error.description });
                    return;
                }
                this.navigate(twoFaRoute, {
                    state: {
                        currentUser: result.currentUser,
                        authToken: result.authToken,
                        userType: this.userType,
                        rememberMe: this.rememberMe,
                        redirectPath: this.redirectPath,
                        otpSessionId: twoFaRes.data!.otpSessionId,
                        recipient: this.identifierField.value.trim(),
                    },
                });
                return;
            }

            // Update session
            this.sessionStore.updateSession({
                currentUser: result.currentUser,
                authToken: result.authToken
            });
            // Save auth details
            saveAuthDetails({
                authToken: result.authToken,
                userType: this.userType,
                rememberMe: this.rememberMe
            });
            successToast(this.t("messages.loginSuccess", { ns: authNamespace }));
        }
        catch (error) {
            logger.error(`${this.userType.value} login failed`, error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => {
                this.isLoggingIn = false;
            });
        }
    }
    // #endregion
}
//#endregion
