import { useSessionStore } from "@/features/session/context";
import { getUserHomeRoute } from "@/features/shared/routes/shared-routes";
import { siteHomeRoute } from "@/features/shared/routes/site-routes";
import { getRedirectPath } from "@/features/shared/utils/route-utils";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { AnimatePresence, motion } from "motion/react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useNavigate, useSearchParams } from "react-router";
import { AuthLegalFooter, AuthPageError, AuthPageLoader } from "../components/auth-page-components";
import { AuthCenteredContent, AuthContent, AuthPage } from "../components/auth-page-container";
import { ChangePasswordStepView } from "./change-password/view";
import { AccountSetupContext, useAccountSetupStore } from "./context";
import { DoctorProfileStepView } from "./doctor-profile/view";
import { EmailVerificationStepView } from "./email-verification/view";
import { PhoneVerificationStepView } from "./phone-verification/view";
import { AccountSetupStep } from "./models";
import { SetupCompletedView } from "./setup-completed/view";
import { AccountSetupStore } from "./store";


//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Account Setup Page
export default function AccountSetupPage() {
    const navigate = useNavigate();
    const sessionStore = useSessionStore();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const [searchParams, setSearchParams] = useSearchParams();

    // If not logged in redirect to site home page
    if (!sessionStore.isLoggedIn) {
        return <Navigate to={siteHomeRoute} replace />;
    }
    const currentUser = sessionStore.currentUser;

    // Get the default redirect based on user type
    const redirectPath = getRedirectPath(searchParams, getUserHomeRoute(currentUser.userType));

    // Check if reset is requested via query parameter
    // Used for testing account reset flow by calling the reset API
    const shouldResetAccountSetup = searchParams.get('reset') === 'true';

    // Store Creation
    const store = useMemo(() => new AccountSetupStore({
        navigate: navigate,
        sessionStore: sessionStore,
        t: t,
        shouldResetAccountSetup: shouldResetAccountSetup,
        onResetComplete: () => {
            const newParams = new URLSearchParams(searchParams);
            newParams.delete('reset');
            setSearchParams(newParams, { replace: true });
        },
    }), []);

    // Set redirect path
    useEffect(() => {
        store.setRedirectPath(redirectPath);
    }, [store, redirectPath]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AccountSetupContext.Provider value={store}>
            <AuthPage contentClassName="flex flex-col" disableNavigation>
                <Observer>
                    {() => {
                        const initDataState = store.initDataState;
                        switch (initDataState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return (
                                    <AuthCenteredContent>
                                        <AuthPageLoader />
                                    </AuthCenteredContent>
                                );
                            case DataStatus.ERROR: {
                                const appError = initDataState.error;
                                return (
                                    <AuthCenteredContent>
                                        <AuthPageError
                                            appError={appError}
                                            onRetry={() => store.loadInitData()}
                                        />
                                    </AuthCenteredContent>
                                );
                            }
                            case DataStatus.LOADED:
                                return <MainStepView />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </AuthPage>
        </AccountSetupContext.Provider>
    );
}
//#endregion


//#region Main Step View
export function MainStepView() {
    const store = useAccountSetupStore();
    return (
        <Observer>
            {() => {
                const currentStep = store.computeCurrentStep();

                return (
                    <AnimatePresence mode="wait">
                        {currentStep === AccountSetupStep.DOCTOR_PROFILE_SETUP && (
                            <motion.div key="doctor-profile" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthContent className="flex-1 flex flex-col max-w-4xl">
                                    <DoctorProfileStepView />
                                    <div className="mt-auto">
                                        <AuthLegalFooter />
                                    </div>
                                </AuthContent>
                            </motion.div>
                        )}

                        {currentStep === AccountSetupStep.PASSWORD_CHANGE && (
                            <motion.div key="password-change" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <ChangePasswordStepView />
                                    <AuthLegalFooter />
                                </AuthCenteredContent>
                            </motion.div>
                        )}

                        {currentStep === AccountSetupStep.PHONE_VERIFICATION && (
                            <motion.div key="phone-verification" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <PhoneVerificationStepView />
                                    <AuthLegalFooter />
                                </AuthCenteredContent>
                            </motion.div>
                        )}

                        {currentStep === AccountSetupStep.EMAIL_VERIFICATION && (
                            <motion.div key="email-verification" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <EmailVerificationStepView />
                                    <AuthLegalFooter />
                                </AuthCenteredContent>
                            </motion.div>
                        )}

                        {currentStep === AccountSetupStep.SETUP_COMPLETED && (
                            <motion.div key="setup-completed" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <SetupCompletedView />
                                    <AuthLegalFooter />
                                </AuthCenteredContent>
                            </motion.div>
                        )}
                    </AnimatePresence>
                );
            }}
        </Observer>
    );
}
//#endregion
