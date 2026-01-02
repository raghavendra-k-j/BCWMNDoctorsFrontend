import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/domain/common/const/common-entity-const";
import { PasswordChangeRequirement } from "@/domain/common/models/password-change-requirement";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField, PasswordRequirementsChecklist } from "@/ui/components/password-field";
import { ArrowRight, ExternalLink, KeyRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormCard, AuthFormHeader } from "../../components/auth-page-container";
import { useAccountSetupStore } from "../context";
import { ChangePasswordContext, ChangePasswordStore, useChangePasswordStore } from "./store";


//#region Change Password Step View
/**
 * Orchestrates the change password step, managing store lifecycle.
 * Integrates with AccountSetupStore to handle the password change flow.
 */
export function ChangePasswordStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);

    // Store Creation
    const store = useMemo(() => new ChangePasswordStore({
        accountSetupStore: accountSetupStore,
        t: t
    }), [accountSetupStore]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    // Get translation key for header
    const changeRequirement = store.changeRequirement;
    const translationKey = getTranslationKeyForRequirement(changeRequirement);

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.submitForm();
    };

    return (
        <ChangePasswordContext.Provider value={store}>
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
                            <KeyRound className="size-6 text-primary-600" />
                        </motion.div>
                    }
                    title={t(`${translationKey}.title`)}
                    description={t(`${translationKey}.description`)}
                />
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <ChangePasswordFormFields />
                    <ChangePasswordActions />
                </form>
            </AuthFormCard>
        </ChangePasswordContext.Provider>
    );
}
//#endregion


//#region Helpers
function getTranslationKeyForRequirement(requirement: PasswordChangeRequirement): string {
    switch (requirement) {
        case PasswordChangeRequirement.SECURITY_CONCERN:
            return "changePassword.securityConcern";
        case PasswordChangeRequirement.FIRST_LOGIN:
        default:
            return "changePassword.firstLogin";
    }
}
//#endregion


//#region Change Password Form Fields
/**
 * Renders the password input fields and terms checkbox.
 */
function ChangePasswordFormFields() {
    const store = useChangePasswordStore();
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
                        />
                    </div>

                    {/* Terms & Conditions Checkbox */}
                    {store.needsConsentAcceptance && (
                        <TermsAndConditionsCheckbox />
                    )}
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
    const store = useChangePasswordStore();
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
                                        href={store.consentDocument.url}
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


//#region Change Password Actions
/**
 * Renders the submit button for the change password form.
 */
function ChangePasswordActions() {
    const store = useChangePasswordStore();
    const t = store.t;

    const changeRequirement = store.changeRequirement;
    const translationKey = getTranslationKeyForRequirement(changeRequirement);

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
                        {t(`${translationKey}.action`, { ns: authNamespace })}
                        {!store.isSubmitting && <ArrowRight className="size-4" />}
                    </Button>
                </div>
            )}
        </Observer>
    );
}
//#endregion
