import { adminHomeRoute } from "@/features/shared/routes/admin-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Hospital } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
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
import { StaffLoginContext, StaffLoginStore, useStaffLoginStore } from "./store";

//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Staff Login Page
/**
 * Staff login page component.
 * Handles authentication flow for staff members including session conflict detection,
 * redirect management, and error handling.
 */
export default function StaffLoginPage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const navigate = useNavigate();

    // Get redirect path from URL params
    const [searchParams] = useSearchParams();
    const redirectPath = getRedirectPath(searchParams, adminHomeRoute);

    // Store Creation
    const store = useMemo(() => new StaffLoginStore({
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
        <StaffLoginContext.Provider value={store}>
            <Observer>
                {() => {
                    // Handle session conflict: patient logged in trying to access staff portal
                    if (sessionStore.isPatientLoggedIn) {
                        return (
                            <AuthPage contentClassName="flex flex-col">
                                <motion.div className="flex-1 flex flex-col" {...pageTransition}>
                                    <AuthCenteredContent className="max-w-lg">
                                        <AuthFormCard>
                                            <SessionConflict
                                                currentRoleLabel={t("labels.patient", { ns: authNamespace })}
                                                targetRoleLabel={t("labels.staffPortal", { ns: authNamespace })}
                                                onLogout={() => sessionStore.logout()}
                                            />
                                        </AuthFormCard>
                                    </AuthCenteredContent>
                                </motion.div>
                            </AuthPage>
                        );
                    }

                    // Already logged in as admin, redirect to target path
                    if (sessionStore.isAdminLoggedIn) {
                        return <Navigate to={redirectPath} replace />;
                    }

                    // Show login form
                    return <StaffLoginContent />;
                }}
            </Observer>
        </StaffLoginContext.Provider>
    );
}
//#endregion


//#region Staff Login Content
/**
 * Renders the main login form content with centered card layout.
 */
function StaffLoginContent() {
    const store = useStaffLoginStore();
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
                                    <Hospital className="size-6 text-primary-600" />
                                </motion.div>
                            }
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
                    </AuthFormCard>
                    <AuthLegalFooter />
                </AuthCenteredContent>
            </motion.div>
        </AuthPage>
    );
}
//#endregion