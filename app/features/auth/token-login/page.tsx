import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { AnimatePresence, motion } from "motion/react";
import { Observer } from "mobx-react-lite";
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
  AuthPageError,
  AuthPageLoader,
} from "../components/auth-page-container";
import { SessionConflict } from "../components/session-conflict";
import { TokenLoginContext, useTokenLoginStore } from "./store";
import { TokenLoginState } from "./models";
import { TokenLoginStore } from "./store";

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
        t,
        token,
      }),
    [sessionStore, navigate, t, token],
  );

  // Store Lifecycle
  useEffect(() => {
    store.mount();
    return () => store.unmount();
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
                    <svg
                      className="size-6 text-destructive"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                </motion.div>
              }
              title={t("tokenLogin.errorTitle", { ns: authNamespace })}
              description={store.errorDescription || store.error}
            />

            <div className="flex flex-col gap-3">
              <button
                onClick={() => store.validateToken()}
                className="w-full px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
              >
                {t("actions.retry")}
              </button>

              <button
                onClick={() => store.goToRegularLogin()}
                className="w-full px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg font-medium transition-colors"
              >
                {t("tokenLogin.goToLogin", { ns: authNamespace })}
              </button>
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
