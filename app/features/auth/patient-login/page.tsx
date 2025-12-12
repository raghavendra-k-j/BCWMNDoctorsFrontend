import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { authCommonsNamespace, baseNamespace, patientAuthNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthCard, AuthCardHeader, AuthLayout } from "../components/auth-layout";
import { PatientLoginContext, PatientLoginStore } from "./store";

export default function PatientLoginPage() {
    const storeRef = useRef<PatientLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([patientAuthNamespace, authCommonsNamespace, baseNamespace]);
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isPatientLoggedIn) {
            // If already logged in then redirect to patient home page
            navigate(patientHomePageRoute);
        }
    }, [sessionStore.isPatientLoggedIn, navigate]);

    if (!storeRef.current) {
        storeRef.current = new PatientLoginStore({
            sessionStore: sessionStore,
            navigate: navigate,
            t: t,
        });
    }
    const store = storeRef.current;

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.login();
    };

    return (
        <PatientLoginContext.Provider value={store}>
            <AuthLayout>
                <AuthCard>
                    <AuthCardHeader
                        title={store.t("login_welcome_title", { ns: patientAuthNamespace })}
                        description={store.t("login_welcome_subtitle", { ns: patientAuthNamespace })}
                    />
                    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
                        <TextFormField
                            id="input-identifier"
                            label={store.t("field_identifier_label", { ns: patientAuthNamespace })}
                            placeholder={store.t("field_identifier_placeholder", { ns: patientAuthNamespace })}
                            field={store.identifierField}
                            required
                        />

                        <PasswordFormField
                            id="input-password"
                            label={store.t("field_password_label", { ns: patientAuthNamespace })}
                            placeholder={store.t("field_password_placeholder", { ns: patientAuthNamespace })}
                            field={store.passwordField}
                        />

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Observer>
                                    {() => (<CheckboxItem
                                        id="checkbox-remember-me"
                                        checked={store.rememberMe}
                                        onCheckedChange={(checked) => store.setRememberMe(!!checked)}
                                        label={store.t("remember_me", { ns: authCommonsNamespace })}
                                        tooltip={store.t("tooltip_remember_me", { ns: authCommonsNamespace })}
                                    />)}
                                </Observer>
                            </div>
                            <Button
                                size="sm"
                                className="shadow-none"
                                variant="link"
                                type="button"
                                onClick={() => store.goToForgotPassword()}
                            >
                                {store.t("forgot_password", { ns: authCommonsNamespace })}
                            </Button>
                        </div>

                        <Observer>
                            {() => (
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={store.loginState.isLoading}
                                >
                                    {store.loginState.isLoading ? store.t("action_login_in_progress", { ns: authCommonsNamespace }) : store.t("action_login", { ns: authCommonsNamespace })}
                                    <ArrowRight className="w-4 h-4" />
                                </Button>
                            )}
                        </Observer>
                    </form>
                </AuthCard>
            </AuthLayout>
        </PatientLoginContext.Provider>
    );
}
