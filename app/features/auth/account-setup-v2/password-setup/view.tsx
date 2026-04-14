import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/domain/common/const/common-entity-const";
import { authNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField, PasswordRequirementsChecklist } from "@/ui/components/password-field";
import { ArrowRight, ExternalLink, KeyRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupV2Store } from "../store";
import { PasswordSetupContext, PasswordSetupStore, usePasswordSetupStore } from "./store";


//#region Password Setup Step View
/**
 * Orchestrates the password setup step, managing store lifecycle.
 * Integrates with AccountSetupV2Store to handle the password setup flow.
 */
export function PasswordSetupStepView() {
    const accountSetupV2Store = useAccountSetupV2Store();
    const { t } = useTranslation([authNamespace]);

    // Store Creation
    const store = useMemo(() => new PasswordSetupStore({
        accountSetupV2Store: accountSetupV2Store,
        t: t
    }), [accountSetupV2Store, t]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
    };

    return (
        <PasswordSetupContext.Provider value={store}>
            <AuthFormCard>
                <AuthFormHeader
                    icon={
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{
                                type: "spring",
                                stiffness: 260,
                                damping: 20
                            }}
                        >
                            <KeyRound className="size-6" style={{ color: "var(--color-primary-500)" }} />
                        </motion.div>
                    }
                    title={t("accountSetup.passwordSetup.title", { ns: authNamespace })}
                    description={t("accountSetup.passwordSetup.description", { ns: authNamespace })}
                />
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <PasswordSetupFormFields />
                    <PasswordSetupActions />
                </form>
            </AuthFormCard>
        </PasswordSetupContext.Provider>
    );
}
//#endregion


//#region Password Setup Form Fields
/**
 * Renders the password input fields and requirements checklist.
 */
function PasswordSetupFormFields() {
    const store = usePasswordSetupStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="space-y-6">
                    {/* Password Fields */}
                    <div className="space-y-4">
                        <PasswordFormField
                            id="new-password"
                            label={t("fields.newPassword.label", { ns: authNamespace })}
                            placeholder={t("fields.newPassword.placeholder", { ns: authNamespace })}
                            field={store.newPasswordField}
                            required
                            maxLength={PASSWORD_MAX_LENGTH}
                        />
                        <PasswordRequirementsChecklist
                            password={store.newPasswordField.value}
                            minLength={PASSWORD_MIN_LENGTH}
                            maxLength={PASSWORD_MAX_LENGTH}
                            t={t}
                        />
                        <PasswordFormField
                            id="confirm-password"
                            label={t("fields.confirmPassword.label", { ns: authNamespace })}
                            placeholder={t("fields.confirmPassword.placeholder", { ns: authNamespace })}
                            field={store.confirmPasswordField}
                            required
                            maxLength={PASSWORD_MAX_LENGTH}
                        />
                    </div>

                    {/* Terms & Conditions Checkbox */}
                    <TermsAndConditionsCheckbox />
                </div>
            )}
        </Observer>
    );
}
//#endregion

//#region Terms and Conditions Checkbox
/**
 * Renders the terms and conditions checkbox with a link to the consent document.
 */
function TermsAndConditionsCheckbox() {
    const store = usePasswordSetupStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="space-y-1.5">
                    <div className="flex items-start gap-2">
                        <CheckboxItem
                            id="checkbox-terms"
                            checked={store.consentAccepted}
                            onCheckedChange={(checked) => store.setConsentAccepted(!!checked)}
                            label={
                                <span className="text-sm text-secondary">
                                    {t("legal.consentAccept", { ns: authNamespace })}{" "}
                                    <a
                                        href="#"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-1"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {t("legal.consentFull", { ns: authNamespace })}
                                        <ExternalLink className="size-3" />
                                    </a>
                                </span>
                            }
                        />
                    </div>
                    {store.consentAcceptError && (
                        <p className="text-sm text-destructive pl-6">
                            {store.consentAcceptError}
                        </p>
                    )}
                </div>
            )}
        </Observer>
    );
}
//#endregion


//#region Password Setup Actions
/**
 * Renders the submit button for the password setup form.
 */
function PasswordSetupActions() {
    const store = usePasswordSetupStore();
    const t = store.t;

    return (
        <Observer>
            {() => (
                <div className="pt-2">
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full"
                        loading={store.isSubmitting}
                    >
                        {t("accountSetup.passwordSetup.actions.submit", { ns: authNamespace })}
                        {!store.isSubmitting && <ArrowRight className="size-4" />}
                    </Button>
                </div>
            )}
        </Observer>
    );
}
//#endregion
