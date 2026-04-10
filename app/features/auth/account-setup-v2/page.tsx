import { AccountSetupStep } from "@/domain/auth/models/account-setup-step";
import { authNamespace, baseNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { AuthLegalFooter } from "../components/auth-page-components";
import { ArrowRight, CircleAlert } from "lucide-react";
import {
    AuthCenteredContent,
    AuthContent,
    AuthFormCard,
    AuthFormHeader,
    AuthPage,
    AuthPageError,
    AuthPageLoader,
} from "../components/auth-page-container";
import { Button } from "@/ui/components/button";
import { DoctorProfileStepView } from "./doctor-profile/view";
import { PasswordSetupStepView } from "./password-setup/view";
import { SetupCompletedStepView } from "./setup-completed/view";
import { AccountSetupV2Context, AccountSetupV2Store, useAccountSetupV2Store } from "./store";
import { VerificationStepView } from "./verification/view";
import { useSessionStore } from "@/features/session/context";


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
    const sessionStore = useSessionStore();
    const params = useParams();
    const accountSetupId = params.accountSetupId;
    if (!accountSetupId) {
        throw new Error("Missing required URL parameter: accountSetupId");
    }

    // Create store
    const store = useMemo(() => new AccountSetupV2Store({
        navigate,
        t,
        accountSetupId,
        sessionStore,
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
                        const initState = store.accountSetupStateLoadState;
                        switch (initState.state) {
                            case DataStatus.INIT:
                            case DataStatus.LOADING:
                                return (
                                    <AuthCenteredContent>
                                        <AuthPageLoader />
                                    </AuthCenteredContent>
                                );
                            case DataStatus.ERROR: {
                                if (store.recoveryState) {
                                    return <AccountSetupRecoveryView />;
                                }

                                return (
                                    <AuthCenteredContent>
                                        <AuthPageError
                                            appError={initState.error}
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


//#region Recovery View
function AccountSetupRecoveryView() {
    const store = useAccountSetupV2Store();
    const { t } = useTranslation([authNamespace, baseNamespace]);
    const recoveryState = store.recoveryState;

    if (!recoveryState) {
        return null;
    }

    const handlePrimaryAction = () => {
        if (recoveryState.action === "login") {
            store.navigateToLogin();
            return;
        }
        store.fetchState();
    };

    return (
        <AuthCenteredContent className="max-w-lg">
            <AuthFormCard>
                <AuthFormHeader
                    icon={<CircleAlert className="size-6 text-destructive" />}
                    title={recoveryState.appError.message}
                    description={recoveryState.appError.description ?? undefined}
                />
                <div className="mt-6">
                    <Button onClick={handlePrimaryAction} className="w-full inline-flex items-center gap-2">
                        {recoveryState.action === "login"
                            ? t("actions.backToLogin", { ns: authNamespace })
                            : t("actions.reloadPage", { ns: baseNamespace })}
                        <ArrowRight className="size-4" />
                    </Button>
                </div>
            </AuthFormCard>
            <AuthLegalFooter />
        </AuthCenteredContent>
    );
}
//#endregion
