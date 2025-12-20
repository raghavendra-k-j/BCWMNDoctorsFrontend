import { AuthCardHeader, SplitAuthContainer } from "@/features/auth/components/auth-container";
import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { AppErrorDialog } from "@/ui/components/alert-dialog/app-error-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useSessionStore } from "../../session/context";
import { LoginForm } from "../components/login-form";
import { SessionConflict } from "../components/session-conflict";
import { PatientLoginContext, PatientLoginStore } from "./store";

export default function PatientLoginPage() {
    const storeRef = useRef<PatientLoginStore | null>(null);
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    useEffect(() => {
        if (sessionStore.isPatientLoggedIn) {
            navigate(patientHomePageRoute, { replace: true });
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

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <Observer>
            {() => {
                if (sessionStore.isAdminLoggedIn) {
                    return (
                        <SplitAuthContainer variant="patient">
                            <SessionConflict
                                currentRoleLabel="Staff"
                                targetRoleLabel="Patient Portal"
                                onLogout={() => sessionStore.logout()}
                            />
                        </SplitAuthContainer>
                    );
                }

                return (
                    <PatientLoginContext.Provider value={store}>
                        <SplitAuthContainer variant="patient">
                            <AuthCardHeader
                                title={t("patientLogin.title", { ns: authNamespace })}
                                description={t("patientLogin.description", { ns: authNamespace })}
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

                            <AppErrorDialog
                                open={store.errorDialogOpen}
                                onOpenChange={(open) => !open && store.dismissError()}
                                error={store.currentError}
                                onRetry={() => store.login()}
                                onDismiss={() => store.dismissError()}
                            />
                        </SplitAuthContainer>
                    </PatientLoginContext.Provider>
                );
            }}
        </Observer>
    );
}
