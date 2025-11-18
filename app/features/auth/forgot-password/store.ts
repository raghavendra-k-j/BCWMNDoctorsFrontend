import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { validateEmail } from "@/domain/validation/email-validation";
import { authCommonsNamespace, commonNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//region Context & Hook
export const ForgotPasswordContext = createContext<ForgotPasswordStore | null>(null);
export const useForgotPasswordStore = () => {
    const store = useContext(ForgotPasswordContext);
    if (!store) {
        throw new Error("useForgotPasswordStore must be used within a ForgotPasswordContext.Provider");
    }
    return store;
};
//endregion

//region Types
export interface ForgotPasswordStoreProps {
    t: TFunction;
    navigate: NavigateFunction;
}
//endregion

//region Store
export class ForgotPasswordStore {
    t: TFunction;
    navigate: NavigateFunction;

    sendResetLinkState: DataState<void> = DataState.init<void>();

    // Form Controller
    form = new FieldsController();

    // Fields
    emailField!: FieldState<string>;

    constructor({ navigate, t }: ForgotPasswordStoreProps) {
        this.navigate = navigate;
        this.t = t;
        makeObservable(this, {
            sendResetLinkState: observable.ref,
        });
        this.initFields();
        this.form.captureInitialState();
    }

    //region Form Initialization
    private initFields() {
        this.emailField = this.form.field<string>("email", "", {
            validator: (value) => {
                return validateEmail({ value, label: this.t("field_email_label", { ns: authCommonsNamespace }) });
            },
        });
    }
    //endregion

    goToLogin() {
        this.navigate("/admin-login");
    }

    validateForm(): boolean {
        return this.form.validateForm();
    }

    //region Send Reset Link Action
    async sendResetLink() {
        if (!this.validateForm()) {
            toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
            return;
        }
        try {
            runInAction(() => {
                this.sendResetLinkState = DataState.loading();
            });

            // TODO: Replace with real API call
            await new Promise((r) => setTimeout(r, 1000));
            
            // Simulate checking if user exists
            const userExists = this.emailField.value === "test@example.com";
            if (!userExists) {
                throw new Error(this.t("account_does_not_exist", { ns: authCommonsNamespace }));
            }

            runInAction(() => {
                this.sendResetLinkState = DataState.data(undefined);
            });

            // Navigate to email-sent page with email in state
            this.navigate("/email-sent", { state: { email: this.emailField.value } });
        }
        catch (error) {
            logger.error("Send reset link failed", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.sendResetLinkState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
    //endregion
}
//endregion
