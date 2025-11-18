import { authCommonsNamespace, commonNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { ArrowRight } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AuthLayout, AuthCard, AuthCardHeader } from "../components/auth-layout";
import { ForgotPasswordContext, ForgotPasswordStore } from "./store";

export default function ForgotPasswordPage() {
    const storeRef = useRef<ForgotPasswordStore | null>(null);
    const { t } = useTranslation([authCommonsNamespace, commonNamespace]);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new ForgotPasswordStore({
            navigate: navigate,
            t: t,
        });
    }
    const store = storeRef.current;

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await store.sendResetLink();
    };

    return (
        <ForgotPasswordContext.Provider value={store}>
            <AuthLayout>
                <AuthCard>
                    <AuthCardHeader
                        title={store.t("forgot_password_title", { ns: authCommonsNamespace })}
                        description={store.t("forgot_password_description", { ns: authCommonsNamespace })}
                    />
                    <form className="flex flex-col gap-5" onSubmit={onSubmit}>
                        <TextFormField
                            id="input-email"
                            label={store.t("field_email_label", { ns: authCommonsNamespace })}
                            placeholder={store.t("field_email_placeholder", { ns: authCommonsNamespace })}
                            field={store.emailField}
                            required
                        />

                        <Observer>
                            {() => (
                                <Button
                                    type="submit"
                                    size="lg"
                                    disabled={store.sendResetLinkState.isLoading}
                                >
                                    {store.sendResetLinkState.isLoading ? store.t("processing", { ns: authCommonsNamespace }) : store.t("send_reset_link", { ns: authCommonsNamespace })}
                                    <ArrowRight className="w-4 h-4" />
                                </Button>
                            )}
                        </Observer>

                        <div className="text-center mt-2">
                            <Button
                                size="sm"
                                className="shadow-none"
                                variant="link"
                                type="button"
                                onClick={() => store.goToLogin()}
                            >
                                {store.t("back_to_login", { ns: authCommonsNamespace })}
                            </Button>
                        </div>
                    </form>
                </AuthCard>
            </AuthLayout>
        </ForgotPasswordContext.Provider>
    );
}
