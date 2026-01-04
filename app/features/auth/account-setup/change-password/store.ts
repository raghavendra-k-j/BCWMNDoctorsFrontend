import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ChangePasswordReq } from "@/domain/auth/models/change-password-models";
import { acceptConsent } from "@/domain/auth/services/account-setup-service";
import { changePassword } from "@/domain/auth/services/auth-service";
import { buildConfirmPasswordValidator, buildNewPasswordValidator } from "@/domain/validation/common-validations";
import { PasswordChangeRequirement } from "@/domain/common/models/password-change-requirement";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import type { IReactionDisposer } from "mobx";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { AccountSetupStore } from "../store";

//#region Context, Hooks
export const ChangePasswordContext = createContext<ChangePasswordStore | null>(null);
export const useChangePasswordStore = () => {
    const store = useContext(ChangePasswordContext);
    if (!store) {
        throw new Error("ChangePasswordStore not found");
    }
    return store;
}
//#endregion


export interface ChangePasswordStoreProps {
    accountSetupStore: AccountSetupStore;
    t: TFunction;
}

//#region Store
export class ChangePasswordStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    form: FieldsController = new FieldsController();

    // Form Fields
    newPasswordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;

    // Consent Checkbox State
    consentAccepted: boolean = false;
    consentAcceptError: string | null = null;

    // Submit State
    isSubmitting: boolean = false;

    // Disposers for mobx
    private _disposers: IReactionDisposer[] = [];

    //#region Constructor
    constructor({ accountSetupStore, t }: ChangePasswordStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            consentAccepted: observable,
            consentAcceptError: observable,
            isSubmitting: observable,
        });
        this.initFields();
    }
    //#endregion

    //#region Lifecycle
    mount() {
        // Re-validate confirm password when new password changes
        this._disposers.push(
            reaction(
                () => this.newPasswordField.value,
                () => {
                    // Only re-validate if confirm password has been touched
                    if (this.confirmPasswordField.isTouched && this.confirmPasswordField.value) {
                        this.confirmPasswordField.validate();
                    }
                }
            )
        );
    }

    unmount() {
        this._disposers.forEach(dispose => dispose());
        this._disposers = [];
    }
    //#endregion

    //#region Common Getters
    get changeRequirement() {
        return this.accountSetupStore.accountSetupStatus.passwordChangeRequirement;
    }

    get userType() {
        return this.accountSetupStore.sessionStore.currentUser.userType;
    }

    get consentDocument() {
        return this.accountSetupStore.accountSetupPolicy.consentDocument;
    }

    get needsConsentAcceptance() {
        return this.accountSetupStore.accountSetupStatus.consentAcceptance.needsAcceptance();
    }
    //#endregion

    //#region Init Fields
    private initFields() {
        this.newPasswordField = this.form.field<string>("new-password", "", {
            validator: buildNewPasswordValidator({ t: this.t })
        });
        this.confirmPasswordField = this.form.field<string>("confirm-password", "", {
            validator: buildConfirmPasswordValidator({ t: this.t, getNewPassword: () => this.newPasswordField.value })
        });
    }
    //#endregion

    //#region Actions
    setConsentAccepted(value: boolean) {
        runInAction(() => {
            this.consentAccepted = value;
            // Clear error when user accepts consent
            if (value) {
                this.consentAcceptError = null;
            }
        });
    }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        // Validate standard form fields
        const formValid = this.form.validateForm();

        // Validate consent acceptance if required
        let consentValid = true;
        if (this.needsConsentAcceptance && !this.consentAccepted) {
            runInAction(() => this.consentAcceptError = this.t("validations.consentRequired", { ns: authNamespace }));
            consentValid = false;
        } else {
            runInAction(() => this.consentAcceptError = null);
        }

        return formValid && consentValid;
    }
    //#endregion

    //#region Submit
    async submitForm(): Promise<void> {
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }
        try {
            runInAction(() => this.isSubmitting = true);

            // Accept consent if required
            if (this.needsConsentAcceptance) {
                const acceptResult = await acceptConsent();
                if (acceptResult.isError()) {
                    throw acceptResult.error;
                }
            }

            // Change password
            const req: ChangePasswordReq = {
                newPassword: this.newPasswordField.value.trim()
            };
            const result = await changePassword({
                userType: this.userType,
                req: req,
            });
            if (result.isError()) {
                throw result.getError();
            }

            const messageKey = this.changeRequirement === PasswordChangeRequirement.FIRST_LOGIN
                ? "messages.passwordSet"
                : "messages.passwordChanged";
            successToast(this.t(messageKey, { ns: authNamespace }));
            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error during password change:", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSubmitting = false);
        }
    }
    //#endregion
}
//#endregion
