import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ChangePasswordReq } from "@/domain/auth/models/change-password-models";
import { changePassword } from "@/domain/auth/services/auth-service";
import { buildConfirmPasswordValidator, buildNewPasswordValidator } from "@/domain/validation/common-validations";
import { errorToast, successToast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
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

export class ChangePasswordStore {
    accountSetupStore: AccountSetupStore;
    t: TFunction;

    form: FieldsController = new FieldsController();
    newPasswordField!: FieldState<string>;
    confirmPasswordField!: FieldState<string>;
    isSubmitting: boolean = false;

    private _disposers: IReactionDisposer[] = [];

    constructor({ accountSetupStore, t }: ChangePasswordStoreProps) {
        this.accountSetupStore = accountSetupStore;
        this.t = t;
        makeObservable(this, {
            isSubmitting: observable,
        });
        this.initFields();
    }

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
    //#endregion


    //#region Init Fields
    initFields() {
        this.newPasswordField = this.form.field<string>("new-password", "", {
            validator: buildNewPasswordValidator({ t: this.t })
        });
        this.confirmPasswordField = this.form.field<string>("confirm-password", "", {
            validator: buildConfirmPasswordValidator({ t: this.t, getNewPassword: () => this.newPasswordField.value })
        });
    }
    //#endregion

    //#region Actions
    async changePassword() {
        // Validate form before submission
        const isValid = this.form.validateForm();
        if (!isValid) {
            return;
        }
        try {
            runInAction(() => {
                this.isSubmitting = true;
            });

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

            // Show success message
            successToast(this.t("messages.passwordChanged"));

            await this.accountSetupStore.loadInitData();
        }
        catch (error) {
            logger.error("Error changing password", error);
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        }
        finally {
            runInAction(() => {
                this.isSubmitting = false;
            });
        }
    }
    //#endregion
}
