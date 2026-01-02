import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { AppErrorModal } from "@/ui/components/alert-dialog/app-error-modal";
import { Hospital } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthDefaultPage, AuthFormContainer, AuthFormHeader, AuthLegalFooter, AuthMainContainer, AuthPageContainer, StaffLoginHero } from "../components/auth-page-components";
import { LoginForm } from "../components/login-form";
import { SessionConflict } from "../components/session-conflict";
import { StaffLoginContext, StaffLoginStore } from "./store";

export default function StaffLoginPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, adminHomeRoute);

    const store = useMemo(() => new StaffLoginStore({ sessionStore, navigate, t }), []);

    useEffect(() => {
        store.setRedirectPath(redirectPath);
    }, [store, redirectPath]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <>
            <Observer>
                {() => {
                    if (sessionStore.isPatientLoggedIn) {
                        return (
                            <AuthDefaultPage>
                                <SessionConflict
                                    currentRoleLabel={t("labels.patient", { ns: authNamespace })}
                                    targetRoleLabel={t("labels.staffPortal", { ns: authNamespace })}
                                    onLogout={() => sessionStore.logout()}
                                />
                            </AuthDefaultPage>
                        );
                    }
                    if (sessionStore.isAdminLoggedIn) {
                        return <Navigate to={redirectPath} replace />;
                    }
                    return (
                        <StaffLoginContext.Provider value={store}>
                            <AuthPageContainer>
                                <StaffLoginHero />
                                <AuthMainContainer>
                                    <AuthFormContainer>
                                        <AuthFormHeader
                                            icon={Hospital}
                                            title={t("staffLogin.title", { ns: authNamespace })}
                                            subtitle={t("staffLogin.description", { ns: authNamespace })}
                                        />

                                        <LoginForm
                                            store={store}
                                            identifierLabel={t("commonLogin.staffIdentifier.label", { ns: authNamespace })}
                                            identifierPlaceholder={t("commonLogin.staffIdentifier.placeholder", { ns: authNamespace })}
                                            rememberMeLabel={t("actions.rememberMe", { ns: authNamespace })}
                                            rememberMeTooltip={t("commonLogin.tooltip.rememberMe", { ns: authNamespace })}
                                            forgotPasswordLabel={t("actions.forgotPassword", { ns: authNamespace })}
                                            loginLabel={t("actions.login", { ns: authNamespace })}
                                            loginInProgressLabel={t("actions.loginInProgress", { ns: authNamespace })}
                                        />
                                    </AuthFormContainer>
                                    <div className="mt-auto">
                                        <AuthLegalFooter />
                                    </div>
                                </AuthMainContainer>
                            </AuthPageContainer>
                        </StaffLoginContext.Provider>
                    );
                }}
            </Observer>

            {/* Error Modal */}
            <Observer>
                {() => {
                    if (!store.loginState.isError) {
                        return null;
                    }
                    return (<AppErrorModal
                        open={store.loginState.isError}
                        onOpenChange={(open) => !open && store.dismissError()}
                        error={store.loginState.error}
                        onRetry={() => store.login()}
                        onDismiss={() => store.dismissError()}
                    />);
                }}
            </Observer>
        </>
    );
}