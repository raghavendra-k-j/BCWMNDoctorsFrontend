import { patientHomePageRoute } from "@/features/shared/routes/patient-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { UserRound } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { useSessionStore } from "../../session/context";
import {
    AuthCenteredContent,
    AuthFormCard,
    AuthFormHeader,
    AuthPage
} from "../components/auth-page-container";
import { LoginForm } from "../components/login-form";
import { SessionConflict } from "../components/session-conflict";
import { AuthLegalFooter } from "../components/auth-page-components";
import { PatientLoginContext, PatientLoginStore, usePatientLoginStore } from "./store";


//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Patient Login Page
/**
 * Patient login page component.
 * Handles authentication flow for patients including session conflict detection,
 * redirect management, and error handling.
 */
export default function PatientLoginPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    // Get redirect path from URL params
    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, patientHomePageRoute);

    // Store Creation
    const store = useMemo(() => new PatientLoginStore({
        sessionStore,
        navigate,
        t
    }), [sessionStore, navigate, t]);

    // Update redirect path when it changes
    useEffect(() => {
        store.setRedirectPath(redirectPath);
    }, [store, redirectPath]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <PatientLoginContext.Provider value={store}>
            <Observer>
                {() => {
                    // Handle session conflict: staff logged in trying to access patient portal
                    if (sessionStore.isAdminLoggedIn) {
                        return (
                            <AuthPage contentClassName="flex flex-col">
                                <motion.div className="flex-1 flex flex-col" {...pageTransition}>
                                    <AuthCenteredContent className="max-w-lg">
                                        <AuthFormCard>
                                            <SessionConflict
                                                currentRoleLabel={t("labels.staff", { ns: authNamespace })}
                                                targetRoleLabel={t("labels.patientPortal", { ns: authNamespace })}
                                                onLogout={() => sessionStore.logout()}
                                            />
                                        </AuthFormCard>
                                    </AuthCenteredContent>
                                </motion.div>
                            </AuthPage>
                        );
                    }

                    // Already logged in as patient, redirect to target path
                    if (sessionStore.isPatientLoggedIn) {
                        return <Navigate to={redirectPath} replace />;
                    }

                    // Show login form
                    return <PatientLoginContent />;
                }}
            </Observer>
        </PatientLoginContext.Provider>
    );
}
//#endregion


//#region Patient Login Content
/**
 * Renders the main login form content with centered card layout.
 */
function PatientLoginContent() {
    const store = usePatientLoginStore();
    const t = store.t;

    return (
        <AuthPage contentClassName="flex flex-col">
            <motion.div className="flex-1 flex flex-col" {...pageTransition}>
                <AuthCenteredContent className="max-w-lg">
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
                                    <UserRound className="size-6 text-primary-600" />
                                </motion.div>
                            }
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
                        <div className="mt-6 text-center text-sm text-secondary">
                            Do not have an account?{" "}
                            <Link to="/patient-signup" className="font-semibold text-primary hover:text-primary-600 hover:underline">
                                Sign up
                            </Link>
                        </div>
                    </AuthFormCard>
                    <AuthLegalFooter />
                </AuthCenteredContent>
            </motion.div>
        </AuthPage>
    );
}
//#endregion
