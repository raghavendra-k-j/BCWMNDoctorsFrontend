import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button/button";
import { AlertTriangle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { useSessionStore } from "../../session/context";
import { AuthLegalFooter } from "../components/auth-page-components";
import {
  AuthCenteredContent,
  AuthFormCard,
  AuthFormHeader,
  AuthPage,
  AuthPageLoader
} from "../components/auth-page-container";
import { SessionConflict } from "../components/session-conflict";
import {
  TokenLoginContext,
  TokenLoginState,
  TokenLoginStore,
  useTokenLoginStore
} from "./store";

//#region Animation Variants
const pageTransition = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.2, ease: "easeOut" as const },
};
//#endregion

//#region Token Login Page
/**
 * Token-based authentication page.
 * Handles magic link authentication, email verification links, and external auth tokens.
 * Automatically validates token from URL and logs in the user.
 */
export default function TokenLoginPage() {
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  const { t } = useTranslation([authNamespace, baseNamespace]);
  const [searchParams] = useSearchParams();

  // Get token from URL params
  const token = searchParams.get("token");

  // Redirect to site home if no token provided
  if (!token) {
    return <Navigate to={siteHomeRoute} replace />;
  }

  // Store Creation
  const store = useMemo(
    () =>
      new TokenLoginStore({
        sessionStore,
        navigate,
        token,
      }),
    [sessionStore, navigate, token],
  );

  // Store Lifecycle
  useEffect(() => {
    store.mount();
  }, [store]);

  return (
    <TokenLoginContext.Provider value={store}>
      <Observer>
        {() => {
          const state = store.state;

          switch (state) {
            case TokenLoginState.IDLE:
            case TokenLoginState.VALIDATING:
              return (
                <AuthPage contentClassName="flex flex-col">
                  <AuthCenteredContent>
                    <AuthPageLoader />
                  </AuthCenteredContent>
                </AuthPage>
              );

            case TokenLoginState.ERROR:
              return <TokenLoginErrorView />;

            case TokenLoginState.CONFLICT:
              return <TokenLoginConflictView />;

            case TokenLoginState.SUCCESS:
              // Redirect happens in store, show loading while redirecting
              return (
                <AuthPage contentClassName="flex flex-col">
                  <AuthCenteredContent>
                    <AuthPageLoader />
                  </AuthCenteredContent>
                </AuthPage>
              );

            default:
              return null;
          }
        }}
      </Observer>
    </TokenLoginContext.Provider>
  );
}
//#endregion

//#region Error View
/**
 * Renders the error state when token validation fails.
 * Displays the error details (e.g., expired token, invalid token) and provides 
 * actions to retry the validation or navigate back to the standard login page.
 */
function TokenLoginErrorView() {
  const store = useTokenLoginStore();
  const { t } = useTranslation(baseNamespace);

  return (
    <AuthPage contentClassName="flex flex-col">
      <motion.div className="flex-1 flex flex-col" {...pageTransition}>
        <AuthCenteredContent>
          <AuthFormCard>
            <AuthFormHeader
              icon={
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 20,
                  }}
                >
                  <div className="p-3 bg-destructive-50 rounded-xl">
                    <AlertTriangle className="size-6 text-destructive" />
                  </div>
                </motion.div>
              }
              title={t("tokenLogin.errorTitle", { ns: authNamespace })}
              description={store.errorDescription || store.error}
            />

            <div className="flex flex-col gap-3 mt-6">
              <Button
                onClick={() => store.validateToken()}
                variant="default"
                className="w-full"
                size="lg"
              >
                {t("actions.retry")}
              </Button>

              <Button
                onClick={() => store.goToRegularLogin()}
                variant="secondary"
                className="w-full"
                size="lg"
              >
                {t("tokenLogin.goToLogin", { ns: authNamespace })}
              </Button>
            </div>
          </AuthFormCard>
          <AuthLegalFooter />
        </AuthCenteredContent>
      </motion.div>
    </AuthPage>
  );
}
//#endregion

//#region Conflict View
/**
 * Renders the session conflict UI when a user tries to log in using a token
 * meant for a different user type (e.g., a Staff user trying to log in using a Patient portal token).
 * Prompts the user to confirm they want to log out of their current active session before proceeding.
 */
function TokenLoginConflictView() {
  const store = useTokenLoginStore();
  const sessionStore = useSessionStore();
  const { t } = useTranslation(authNamespace);

  const currentRoleLabel = sessionStore.currentUser?.userType.isPatient
    ? t("labels.patient")
    : t("labels.staff");
  const targetRoleLabel = store.detectedUserType?.isPatient
    ? t("labels.patientPortal")
    : t("labels.staffPortal");

  return (
    <AuthPage contentClassName="flex flex-col">
      <motion.div className="flex-1 flex flex-col" {...pageTransition}>
        <AuthCenteredContent>
          <AuthFormCard>
            <SessionConflict
              currentRoleLabel={currentRoleLabel}
              targetRoleLabel={targetRoleLabel}
              onLogout={() => store.handleConflictConfirm()}
            />
          </AuthFormCard>
          <AuthLegalFooter />
        </AuthCenteredContent>
      </motion.div>
    </AuthPage>
  );
}
//#endregion
