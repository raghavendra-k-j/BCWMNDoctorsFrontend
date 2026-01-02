import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { AppErrorModal } from "@/ui/components/alert-dialog/app-error-modal";
import { UserRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthDefaultPage, AuthFormContainer, AuthFormHeader, AuthLegalFooter, AuthMainContainer, AuthPageContainer, PatientLoginHero } from "../components/auth-page-components";
import { LoginForm } from "../components/login-form";
import { SessionConflict } from "../components/session-conflict";
import { PatientLoginContext, PatientLoginStore } from "./store";

export default function PatientLoginPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, patientHomePageRoute);

    const store = useMemo(() => new PatientLoginStore({ sessionStore, navigate, t }), []);

    useEffect(() => {
        if (sessionStore.isPatientLoggedIn) {
            navigate(redirectPath, { replace: true });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        store.setRedirectPath(redirectPath);
        store.mount();
        return () => store.unmount();
    }, [store, redirectPath]);

    return (
        <Observer>
            {() => {
                if (sessionStore.isAdminLoggedIn) {
                    return (
                        <AuthDefaultPage>
                            <SessionConflict
                                currentRoleLabel={t("labels.staff", { ns: authNamespace })}
                                targetRoleLabel={t("labels.patientPortal", { ns: authNamespace })}
                                onLogout={() => sessionStore.logout()}
                            />
                        </AuthDefaultPage>
                    );
                }

                if (sessionStore.isPatientLoggedIn) {
                    return <Navigate to={redirectPath} replace />;
                }

                return (
                    <PatientLoginContext.Provider value={store}>
                        <AuthPageContainer>
                            <PatientLoginHero />
                            <AuthMainContainer>
                                <AuthFormContainer>
                                    <AuthFormHeader
                                        icon={UserRound}
                                        title={t("patientLogin.title", { ns: authNamespace })}
                                        subtitle={t("patientLogin.description", { ns: authNamespace })}
                                    />

                                    <LoginForm
                                        store={store}
                                        identifierLabel={t("commonLogin.patientIdentifier.label", { ns: authNamespace })}
                                        identifierPlaceholder={t("commonLogin.patientIdentifier.placeholder", { ns: authNamespace })}
                                        rememberMeLabel={t("actions.rememberMe", { ns: authNamespace })}
                                        rememberMeTooltip={t("commonLogin.tooltip.rememberMe", { ns: authNamespace })}
                                        forgotPasswordLabel={t("actions.forgotPassword", { ns: authNamespace })}
                                        loginLabel={t("actions.login", { ns: authNamespace })}
                                        loginInProgressLabel={t("actions.loginInProgress", { ns: authNamespace })}
                                    />

                                    <AppErrorModal
                                        open={store.loginState.isError || store.loginState.isLoading}
                                        onOpenChange={(open) => !open && store.dismissError()}
                                        error={store.loginState.isError ? store.loginState.error : null}
                                        onRetry={() => store.login()}
                                        onDismiss={() => store.dismissError()}
                                    />
                                </AuthFormContainer>
                                <div className="mt-auto">
                                    <AuthLegalFooter />
                                </div>
                            </AuthMainContainer>
                        </AuthPageContainer>
                    </PatientLoginContext.Provider>
                );
            }}
        </Observer>
    );
}
