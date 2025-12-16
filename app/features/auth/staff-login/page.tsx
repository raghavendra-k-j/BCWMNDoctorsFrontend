import { getAdminHomePath } from "@/features/shared/utils/auth-nav-util";
import { adminAuthNamespace, authCommonsNamespace, commonNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { Checkbox, CheckboxItem } from "@/ui/components/checkbox/checkbox";
import { Label } from "@/ui/components/label/label";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthLayout, AuthCard, AuthCardHeader } from "../components/auth-layout-new";
import { StaffLoginContext, StaffLoginStore } from "./store";

export default function StaffLoginPage() {
    const storeRef = useRef<StaffLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([adminAuthNamespace, authCommonsNamespace, commonNamespace]);
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isAdminLoggedIn) {
            navigate(getAdminHomePath());
        }
    }, [sessionStore.isAdminLoggedIn, navigate]);

    if (!storeRef.current) {
        storeRef.current = new StaffLoginStore({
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
        <StaffLoginContext.Provider value={store}>
            <AuthLayout>
                <AuthCard>
                    <AuthCardHeader
                        title={store.t("login_welcome_title", { ns: adminAuthNamespace })}
                        description={store.t("login_welcome_subtitle", { ns: adminAuthNamespace })}
                    />
                    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
                        <TextFormField
                            id="input-identifier"
                            label={store.t("field_identifier_label", { ns: adminAuthNamespace })}
                            placeholder={store.t("field_identifier_placeholder", { ns: adminAuthNamespace })}
                            field={store.identifierField}
                            required
                        />

                        <PasswordFormField
                            id="input-password"
                            label={store.t("field_password_label", { ns: adminAuthNamespace })}
                            placeholder={store.t("field_password_placeholder", { ns: adminAuthNamespace })}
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
        </StaffLoginContext.Provider>
    );
}