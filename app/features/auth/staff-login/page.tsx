import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { SplitAuthContainer, AuthCardHeader } from "@/features/auth/components/auth-container";
import { StaffLoginContext, StaffLoginStore } from "./store";
import { LoginForm } from "../components/login-form";
import { SessionConflict } from "../components/session-conflict";
import { Observer } from "mobx-react-lite";
import { AppErrorDialog } from "@/ui/components/alert-dialog/app-error-dialog";

export default function StaffLoginPage() {
    const storeRef = useRef<StaffLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isAdminLoggedIn) {
            navigate(adminHomeRoute, { replace: true });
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

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <Observer>
            {() => {
                if (sessionStore.isPatientLoggedIn) {
                    return (
                        <SplitAuthContainer variant="staff">
                            <SessionConflict
                                currentRoleLabel="Patient"
                                targetRoleLabel="Staff Portal"
                                onLogout={() => sessionStore.logout()} 
                            />
                        </SplitAuthContainer>
                    );
                }

                return (
                    <StaffLoginContext.Provider value={store}>
                        <SplitAuthContainer variant="staff">
                            <AuthCardHeader
                                title={t("staffLogin.title", { ns: authNamespace })}
                                description={t("staffLogin.description", { ns: authNamespace })}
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

                            <AppErrorDialog
                                open={store.errorDialogOpen}
                                onOpenChange={(open) => !open && store.dismissError()}
                                error={store.currentError}
                                onRetry={() => store.login()}
                                onDismiss={() => store.dismissError()}
                            />
                        </SplitAuthContainer>
                    </StaffLoginContext.Provider>
                );
            }}
        </Observer>
    );
}