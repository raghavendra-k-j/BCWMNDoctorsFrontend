import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { UserType } from "@/domain/common/models/user-type";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { AnimatePresence, motion } from "motion/react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { AuthLegalFooter } from "../components/auth-page-components";
import {
    AuthCenteredContent,
    AuthContent,
    AuthPage,
    AuthPageError,
    AuthPageLoader,
} from "../components/auth-page-container";
import { AccountSetupV2Context, useAccountSetupV2Store } from "./context";
import { AccountSetupV2Store } from "./store";
import { VerificationStepView } from "./verification/view";
import { PasswordSetupStepView } from "./password-setup/view";
import { DoctorProfileStepView } from "./doctor-profile/view";
import { SetupCompletedStepView } from "./setup-completed/view";


//#region Animation Variants
const pageTransition = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
    transition: { duration: 0.2, ease: "easeOut" as const }
};
//#endregion


//#region Account Setup V2 Page
export default function AccountSetupV2Page() {
    const navigate = useNavigate();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const params = useParams();

    // Extract accountSetupId from URL params
    const accountSetupId = params.accountSetupId;

    // Validate required params
    if (!accountSetupId) {
        return (
            <AuthPage contentClassName="flex flex-col">
                <AuthCenteredContent className="max-w-lg">
                    <div className="text-center py-8">
                        <p className="text-secondary">
                            Missing account setup ID. Please go back to login and try again.
                        </p>
                    </div>
                </AuthCenteredContent>
            </AuthPage>
        );
    }

    // Create store
    const store = useMemo(() => new AccountSetupV2Store({
        navigate,
        t,
        accountSetupId,
    }), [accountSetupId]);

    // Store Lifecycle
    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AccountSetupV2Context.Provider value={store}>
            <AuthPage contentClassName="flex flex-col">
                <Observer>
                    {() => {
                        const initState = store.initState;
                        switch (initState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return (
                                    <AuthCenteredContent>
                                        <AuthPageLoader />
                                    </AuthCenteredContent>
                                );
                            case DataStatus.ERROR: {
                                const appError = initState.error;
                                return (
                                    <AuthCenteredContent>
                                        <AuthPageError
                                            appError={appError}
                                            onRetry={() => store.fetchState()}
                                        />
                                    </AuthCenteredContent>
                                );
                            }
                            case DataStatus.LOADED:
                                return <StepRouter />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
            </AuthPage>
        </AccountSetupV2Context.Provider>
    );
}
//#endregion


//#region Step Router
function StepRouter() {
    const store = useAccountSetupV2Store();

    return (
        <Observer>
            {() => {
                const currentStep = store.currentStep;

                return (
                    <AnimatePresence mode="wait">
                        {/* Primary & Secondary Verification */}
                        {(currentStep === AccountSetupStep.PRIMARY_VERIFICATION ||
                            currentStep === AccountSetupStep.SECONDARY_VERIFICATION) && (
                                <motion.div key={`verification-${currentStep}`} className="flex-1 flex flex-col" {...pageTransition}>
                                    <AuthCenteredContent className="max-w-lg">
                                        <VerificationStepView />
                                        <AuthLegalFooter />
                                    </AuthCenteredContent>
                                </motion.div>
                            )}

                        {/* Password Setup */}
                        {currentStep === AccountSetupStep.PASSWORD_SETUP && (
                            <motion.div key="password-setup" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <PasswordSetupStepView />
                                    <AuthLegalFooter />
                                </AuthCenteredContent>
                            </motion.div>
                        )}

                        {/* Doctor Profile Setup */}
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

                        {/* Setup Completed */}
                        {currentStep === AccountSetupStep.COMPLETED && (
                            <motion.div key="setup-completed" className="flex-1 flex flex-col" {...pageTransition}>
                                <AuthCenteredContent className="max-w-lg">
                                    <SetupCompletedStepView />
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
