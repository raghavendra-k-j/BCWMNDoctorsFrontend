import { PasswordChangeRequirement } from "@/domain/common/models/password-change-requirement";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { PasswordFormField } from "@/ui/components/password-field";
import { ArrowRight, KeyRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { AuthFormContainer, AuthFormHeader, AuthMainContainer } from "../../components/auth-page-components";
import { useAccountSetupStore } from "../context";
import { ChangePasswordContext, ChangePasswordStore, useChangePasswordStore } from "./store";


//#region Change Password Step View
export function ChangePasswordStepView() {
    const accountSetupStore = useAccountSetupStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const store = useMemo(() => new ChangePasswordStore({
        accountSetupStore: accountSetupStore,
        t: t
    }), [accountSetupStore]);
    const changeRequirement = store.changeRequirement;
    const translationKey = getTranslationKeyForRequirement(changeRequirement);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AuthMainContainer>
            <ChangePasswordContext.Provider value={store}>
                <AuthFormContainer>
                    <AuthFormHeader
                        icon={KeyRound}
                        title={t(`${translationKey}.title`)}
                        subtitle={t(`${translationKey}.description`)}
                    />
                    <Observer>
                        {() => (
                            <ChangePasswordBody
                                isSubmitting={store.isSubmitting}
                                onSubmit={() => store.changePassword()}
                            />
                        )}
                    </Observer>
                </AuthFormContainer>
            </ChangePasswordContext.Provider>
        </AuthMainContainer>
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

//#region Change Password Body
interface ChangePasswordBodyProps {
    isSubmitting: boolean;
    onSubmit: () => void;
}

function ChangePasswordBody({ isSubmitting, onSubmit }: ChangePasswordBodyProps) {
    const store = useChangePasswordStore();
    const t = store.t;
    return (
        <div className="space-y-10">
            <div className="space-y-6">
                <PasswordFormField
                    id="new-password"
                    label={t("fields.newPassword.label")}
                    placeholder={t("fields.newPassword.placeholder")}
                    field={store.newPasswordField}
                    required
                />
                <PasswordFormField
                    id="confirm-password"
                    label={t("fields.confirmPassword.label")}
                    placeholder={t("fields.confirmPassword.placeholder")}
                    field={store.confirmPasswordField}
                    required
                />
            </div>
            <Button
                size="lg"
                className="w-full"
                loading={isSubmitting}
                onClick={onSubmit}
            >
                {t("changePassword.actions.submitAndContinue")}
                {!isSubmitting && <ArrowRight className="size-4" />}
            </Button>
        </div>
    );
}
//#endregion
