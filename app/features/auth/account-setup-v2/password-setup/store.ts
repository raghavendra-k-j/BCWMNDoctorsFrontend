import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { buildConfirmPasswordValidator, buildNewPasswordValidator } from "@/domain/validation/common-validations";
import { authNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import type { IReactionDisposer } from "mobx";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { setAccountSetupPassword } from "@/domain/auth/services/auth-service";


//#region Context, Hooks
export const PasswordSetupContext = createContext<PasswordSetupStore | null>(null);
export const usePasswordSetupStore = () => {
    const store = useContext(PasswordSetupContext);
    if (!store) {
        throw new Error("usePasswordSetupStore must be used within a PasswordSetupContext.Provider");
    }
    return store;
};
//#endregion


//#region Store Props
export interface PasswordSetupStoreProps {
    accountSetupV2Store: import("../store").AccountSetupV2Store;
    t: TFunction;
}
//#endregion


//#region Store
export class PasswordSetupStore {
    accountSetupV2Store: import("../store").AccountSetupV2Store;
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
    constructor({ accountSetupV2Store, t }: PasswordSetupStoreProps) {
        this.accountSetupV2Store = accountSetupV2Store;
        this.t = t;
        makeObservable(this, {
            isSubmitting: observable,
            consentAccepted: observable,
            consentAcceptError: observable,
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
            if (value) {
                this.consentAcceptError = null;
            }
        });
    }
    //#endregion

    //#region Validate Form
    validateForm(): boolean {
        const formValid = this.form.validateForm();
        
        let consentValid = true;
        if (!this.consentAccepted) {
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

            const result = await setAccountSetupPassword(
                this.accountSetupV2Store.accountSetupId,
                { password: this.newPasswordField.value.trim() }
            );

            if (result.isError()) {
                throw result.getError();
            }

            successToast(this.t("messages.passwordSet", { ns: authNamespace }));
            this.accountSetupV2Store.updateState(result.getData());
        }
        catch (error) {
            logger.error("Error during password setup:", error);
            const appError = toAppError(error);
            if (await this.accountSetupV2Store.handleAccountSetupError(appError)) {
                return;
            }
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => this.isSubmitting = false);
        }
    }
    //#endregion
}
//#endregion
